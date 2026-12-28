/** How much quieter the people behind the agent are, in decibels. */
const QUIETER_BY = 10;

const loudness = (samples: Float32Array): number =>
  Math.sqrt(
    samples.reduce((sum, sample) => sum + sample ** 2, 0) / samples.length,
  );

/** Puts other people talking behind the agent, as in a bank or a market. */
export function addVoices(
  agent: Float32Array,
  others: Float32Array[],
): Float32Array {
  const crowd = agent.map((_, index) =>
    others.reduce((sum, other) => sum + (other[index % other.length] ?? 0), 0),
  );
  const scale = loudness(agent) / loudness(crowd) / 10 ** (QUIETER_BY / 20);
  return agent.map((sample, index) => sample + (crowd[index] ?? 0) * scale);
}
