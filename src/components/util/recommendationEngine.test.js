import { describe, expect, it } from 'vitest';
import { formatDuration, getRecommendations, isUsefulLogEntry } from './recommendationEngine';
import tools from '../../data/tools';

const NOW = new Date('2026-12-14T12:00:00.000Z').getTime();
const event = (type, details = {}, ageHours = 1) => ({
  type,
  date: new Date(NOW - ageHours * 60 * 60 * 1000).toISOString(),
  ...details,
});

describe('recommendationEngine', () => {
  it('shows popular tools when there is insufficient activity', () => {
    const result = getRecommendations({ activity: { events: [], toolClicks: {} }, tools, now: NOW });
    expect(result.isFallback).toBe(true);
    expect(result.recommendations).toHaveLength(3);
    expect(result.recommendations[0].reason).toBe('Popular on AI-Verse');
  });

  it('personalizes recommendations from valid searches and tool views', () => {
    const activity = {
      events: [
        event('search', { query: 'write blog content' }),
        event('search', { query: 'write an article' }),
        event('view', { name: 'ChatGPT' }),
      ],
      toolClicks: {},
    };
    const result = getRecommendations({ activity, tools, now: NOW });
    expect(result.isFallback).toBe(false);
    expect(result.validActivities).toBe(3);
    expect(result.recommendations).toHaveLength(3);
    expect(result.recommendations[0].category).toBe('Writing');
    expect(result.recommendations[0].matchScore).toBeGreaterThan(0);
    expect(result.recommendations[0].reason).toMatch(/searched|viewed/i);
  });

  it('ignores gibberish searches when calculating valid activity', () => {
    const result = getRecommendations({
      activity: { events: [event('search', { query: 'xqzvplm' })], toolClicks: {} },
      tools, now: NOW,
    });
    expect(result.validActivities).toBe(0);
    expect(result.isFallback).toBe(true);
    expect(result.searches).toBe(0);
  });

  it('does not recommend tools viewed three or more times', () => {
    const result = getRecommendations({
      activity: { events: [], toolClicks: { ChatGPT: 3 } },
      tools, now: NOW,
    });
    expect(result.recommendations.some((tool) => tool.name === 'ChatGPT')).toBe(false);
  });

  it('keeps profile percentages at 100 when there is scored activity', () => {
    const result = getRecommendations({
      activity: { events: [event('view', { name: 'ChatGPT' }), event('view', { name: 'Cursor' }), event('search', { query: 'write article' })], toolClicks: {} },
      tools, now: NOW,
    });
    expect(result.profile.reduce((sum, item) => sum + item.percent, 0)).toBe(100);
  });

  it('counts visits and formats time spent on tools', () => {
    const result = getRecommendations({
      activity: { events: [event('visit', { name: 'ChatGPT', seconds: 125 })], toolClicks: {} },
      tools, now: NOW,
    });
    expect(result.toolTime.totalSeconds).toBe(125);
    expect(result.toolTime.items[0]).toMatchObject({ name: 'ChatGPT', seconds: 125, percent: 100 });
    expect(formatDuration(75)).toBe('1m 15s');
    expect(formatDuration(3660)).toBe('1h 1m');
  });

  it('filters unhelpful search log entries', () => {
    expect(isUsefulLogEntry('Searched "write an article"')).toBe(true);
    expect(isUsefulLogEntry('Searched "xqzvplm"')).toBe(false);
    expect(isUsefulLogEntry('Viewed "ChatGPT"')).toBe(true);
  });

  it('does not count events outside the selected current and previous ranges', () => {
    const result = getRecommendations({
      activity: { events: [event('view', { name: 'ChatGPT' }, 24 * 30)], toolClicks: {} },
      tools, rangeDays: 7, now: NOW,
    });
    expect(result.views).toBe(0);
    expect(result.prevViews).toBe(0);
  });
});

// Additional coverage for scoring, saved activity, category events and edge cases.
describe('recommendationEngine scoring and edge cases', () => {
  it('counts saved tools as valid activity and gives their category extra weight', () => {
    const result = getRecommendations({
      activity: { events: [], toolClicks: {} },
      savedTools: ['ChatGPT'],
      tools,
      now: NOW,
    });

    expect(result.validActivities).toBe(1);
    expect(result.profile.find((item) => item.category === 'Writing').score).toBe(3);
    expect(result.topCategory).toBe('Writing');
  });

  it('uses category events as valid signals for recommendations', () => {
    const result = getRecommendations({
      activity: {
        events: [
          event('category', { category: 'Coding' }),
          event('category', { category: 'Coding' }),
          event('category', { category: 'Coding' }),
        ],
        toolClicks: {},
      },
      tools,
      now: NOW,
    });

    expect(result.validActivities).toBe(3);
    expect(result.isFallback).toBe(false);
    expect(result.topCategory).toBe('Coding');
    expect(result.recommendations[0].category).toBe('Coding');
  });

  it('does not return duplicate recommendations', () => {
    const result = getRecommendations({
      activity: {
        events: [
          event('search', { query: 'write article' }),
          event('search', { query: 'write blog' }),
          event('view', { name: 'ChatGPT' }),
        ],
        toolClicks: {},
      },
      tools,
      now: NOW,
    });
    const names = result.recommendations.map((item) => item.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('returns zero profile percentages when there is no scored activity', () => {
    const result = getRecommendations({
      activity: { events: [], toolClicks: {} },
      tools,
      now: NOW,
    });
    expect(result.profile.every((item) => item.percent === 0)).toBe(true);
    expect(result.topCategory).toBe('None yet');
  });

  it('includes saved tools in the profile but does not count old events in the current period', () => {
    const result = getRecommendations({
      activity: {
        events: [event('view', { name: 'ChatGPT' }, 24 * 20)],
        toolClicks: {},
      },
      savedTools: ['Cursor'],
      tools,
      rangeDays: 7,
      now: NOW,
    });
    expect(result.views).toBe(0);
    expect(result.validActivities).toBe(1);
    expect(result.topCategory).toBe('Coding');
  });
});
