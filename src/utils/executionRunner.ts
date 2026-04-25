export type ScriptStatus = "pending" | "running" | "done";

export const useExecutionRunner = () => {
  const state: Record<number, ScriptStatus> = {};

  const initState = (waves: number[][]) => {
    Object.keys(state).forEach((k) => delete state[Number(k)]);

    waves.flat().forEach((id) => {
      state[id] = "pending";
    });
  };

  const runScript = (id: number) => {
    const delay = Math.random() * 1500 + 500;

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        resolve();
      }, delay);
    });
  };

  const runWave = async (wave: number[]) => {
    wave.forEach((id) => {
      state[id] = "running";
    });

    await Promise.all(
      wave.map(async (id) => {
        await runScript(id);
        state[id] = "done";
      }),
    );
  };

  const runPlan = async (
    waves: number[][],
    onUpdate: (s: Record<number, ScriptStatus>) => void,
  ) => {
    initState(waves);
    onUpdate({ ...state });

    for (const wave of waves) {
      await runWave(wave);
      onUpdate({ ...state });
    }
  };

  return {
    runPlan,
  };
};