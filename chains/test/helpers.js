// Test helper (not a test file): builds minimal synthetic timelines
// in the demo format for the chains unit tests.
export function makeTimeline({ players, ball, phase = 'build_up', t = 0 } = {}) {
  return {
    meta: { version: 'timeline-v1', kind: 'TEST_SYNTHETIC', teams: { HOME: 'home', AWAY: 'away' } },
    players: [],
    events: [],
    frames: [
      {
        t,
        phase,
        ball: ball === undefined ? null : ball,
        players: (players || []).map((p) => ({
          id: p.id,
          team: p.team,
          x: p.x,
          z: p.z,
          speed_m_s: p.speed ?? 0,
          heading_deg: p.heading ?? 0,
          anim: 'Idle.fbx',
        })),
      },
    ],
  };
}

export const P = (id, team, x, z, extra = {}) => ({ id, team, x, z, ...extra });
