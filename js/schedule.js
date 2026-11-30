// ============================================================
// REWINDTV — REGION-AWARE ERA-PROGRESSION SCHEDULE ENGINE
//
// Each REGION ('india' | 'global') has its own independent timeline.
// Within a region, only ONE era airs at a time, progressing
// 50s → 60s → 70s → 80s → 90s → 00s → 10s (looping), skipping any era
// with no content. Each era picks up to CHANNEL_CAP channels (lowest
// number first) — each airs ONE episode per day, advancing through its
// own show-rotation queue (finish a show's ~SEASON_CAP-episode run,
// then rotate to the next), so a slot never gets "stuck" on episode 1.
//
// Everything that has already aired is permanently derivable as an
// "archive" — nothing persisted, all computed from the day index.
//
// All public functions take an optional `region` (defaults to the
// active DB region) so callers can query either world.
// ============================================================

const Schedule = (() => {

  const ERA_ORDER = ['50s', '60s', '70s', '80s', '90s', '00s', '10s'];
  const CHANNEL_CAP = 4;       // at most this many channels air per day
  const SEASON_CAP = 26;       // max episodes-per-show counted toward rotation
  const START_HOUR = 16, START_MINUTE = 30; // 4:30 PM tune-in window start
  const END_HOUR = 18, END_MINUTE = 30;     // 6:30 PM window end

  const EPOCH = new Date(2026, 0, 1);
  function dayIndex() {
    return Math.floor((new Date() - EPOCH) / 86400000);
  }

  function activeRegion(region) {
    return region || (typeof DB !== 'undefined' ? DB.getRegion() : 'india');
  }

  function effectiveEpisodeCount(show) {
    return Math.min(show.episode_count || 12, SEASON_CAP);
  }

  // Deterministic rotation queue for one channel within one era.
  // (channelId is globally unique, so this is region-independent.)
  function getRotationQueue(channelId, era) {
    return DB.getShowsForChannel(channelId, era, 'all')
      .slice()
      .sort((a, b) => a.id.localeCompare(b.id));
  }

  // Up to CHANNEL_CAP channels in `region` (lowest number first) that
  // have any content for this era.
  function getActiveChannelsForEra(era, region) {
    return DB.getAllChannels(activeRegion(region))
      .slice()
      .sort((a, b) => a.number - b.number)
      .filter(ch => getRotationQueue(ch.id, era).length > 0)
      .slice(0, CHANNEL_CAP);
  }

  // Days for every active channel's queue to complete one full pass in
  // this era (the longest one sets the pace).
  function eraDurationDays(era, region) {
    const channels = getActiveChannelsForEra(era, region);
    if (!channels.length) return 0;
    return Math.max(...channels.map(ch => {
      const queue = getRotationQueue(ch.id, era);
      return queue.reduce((sum, s) => sum + effectiveEpisodeCount(s), 0);
    }));
  }

  // Cumulative timeline for a region across all eras, skipping empty
  // ones. Cached per region — content doesn't change at runtime.
  const _timelineCache = {};
  function getEraTimeline(region) {
    const r = activeRegion(region);
    if (_timelineCache[r]) return _timelineCache[r];
    let cursor = 0;
    const timeline = ERA_ORDER.map(era => {
      const duration = eraDurationDays(era, r);
      const entry = { era, startDay: cursor, durationDays: duration, activeChannels: getActiveChannelsForEra(era, r) };
      cursor += duration;
      return entry;
    }).filter(entry => entry.durationDays > 0);
    _timelineCache[r] = { entries: timeline, totalDays: cursor };
    return _timelineCache[r];
  }

  // Which era is active "today" in a region (looping once exhausted).
  function getActiveEraInfo(forDayIndex, region) {
    const { entries, totalDays } = getEraTimeline(region);
    if (!entries.length || totalDays <= 0) return null;

    const loopedDay = ((forDayIndex % totalDays) + totalDays) % totalDays;
    for (const entry of entries) {
      if (loopedDay >= entry.startDay && loopedDay < entry.startDay + entry.durationDays) {
        return { ...entry, localDay: loopedDay - entry.startDay, cycleNumber: Math.floor(forDayIndex / totalDays) };
      }
    }
    return null; // unreachable
  }

  // Resolve which show + episode a channel's queue is on, given a local
  // day count into its current run through that era.
  function resolveQueuePosition(channelId, era, localDay) {
    const queue = getRotationQueue(channelId, era);
    if (!queue.length) return null;
    const totalUnits = queue.reduce((sum, s) => sum + effectiveEpisodeCount(s), 0);
    if (totalUnits <= 0) return null;

    let position = ((localDay % totalUnits) + totalUnits) % totalUnits;
    for (const show of queue) {
      const count = effectiveEpisodeCount(show);
      if (position < count) return { show, episode: position + 1 };
      position -= count;
    }
    return null;
  }

  // ---- Public: what airs on ANY given absolute day index, in a region ----
  function getLineupForDay(forDayIndex, region) {
    const active = getActiveEraInfo(forDayIndex, region);
    if (!active) return { day: forDayIndex, region: activeRegion(region), era: null, channels: [] };

    const channels = active.activeChannels.map(channel => {
      const content = resolveQueuePosition(channel.id, active.era, active.localDay);
      return { channel, show: content ? content.show : null, episode: content ? content.episode : null };
    });

    return { day: forDayIndex, region: activeRegion(region), era: active.era, channels };
  }

  // ---- Public: what's on TODAY (active region unless overridden) ----
  function getTodaysLineup(region) {
    return getLineupForDay(dayIndex(), region);
  }

  // What's airing on one specific channel today, or off-air.
  function getCurrentSlot(channelId, region) {
    const lineup = getTodaysLineup(region);
    const entry = lineup.channels.find(c => c.channel.id === channelId);
    if (!entry) return { era: lineup.era, show: null, episode: null };
    return { era: lineup.era, show: entry.show, episode: entry.episode };
  }

  // ---- Public: permanent archive for a channel ----
  function getArchiveForChannel(channelId) {
    // Region is implied by the channel itself.
    const channel = (typeof DB !== 'undefined') ? DB.getChannel(channelId) : null;
    const region = channel ? channel.region : undefined;

    const today = dayIndex();
    const active = getActiveEraInfo(today, region);
    const { entries } = getEraTimeline(region);
    const archive = [];

    entries.forEach(entry => {
      const isActiveEra = active && entry.era === active.era;
      const isChannelActive = entry.activeChannels.some(ch => ch.id === channelId);
      if (!isChannelActive) return;

      const queue = getRotationQueue(channelId, entry.era);

      if (!isActiveEra) {
        queue.forEach(show => {
          archive.push({ era: entry.era, show, episodesAvailable: effectiveEpisodeCount(show) });
        });
        return;
      }

      let remaining = active.localDay;
      for (const show of queue) {
        const count = effectiveEpisodeCount(show);
        if (remaining >= count) {
          archive.push({ era: entry.era, show, episodesAvailable: count });
          remaining -= count;
        } else {
          archive.push({ era: entry.era, show, episodesAvailable: remaining + 1 });
          break;
        }
      }
    });

    return archive;
  }

  function formatSlotTime(startMinute) {
    const h = Math.floor(startMinute / 60);
    const m = startMinute % 60;
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = ((h + 11) % 12) + 1;
    return `${h12}:${String(m).padStart(2, '0')} ${period}`;
  }

  // Clear cached timelines (call if content is mutated at runtime, e.g. Admin).
  function invalidateCache() {
    Object.keys(_timelineCache).forEach(k => delete _timelineCache[k]);
  }

  return {
    ERA_ORDER, CHANNEL_CAP, SEASON_CAP, START_HOUR, START_MINUTE, END_HOUR, END_MINUTE,
    dayIndex, getRotationQueue, getActiveChannelsForEra, eraDurationDays,
    getEraTimeline, getActiveEraInfo, resolveQueuePosition,
    getLineupForDay, getTodaysLineup, getCurrentSlot, getArchiveForChannel,
    formatSlotTime, invalidateCache,
  };

})();
