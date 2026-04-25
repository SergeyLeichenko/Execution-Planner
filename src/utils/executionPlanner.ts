export interface VulnerabilityScript {
  scriptId: number;
  dependencies: number[];
}

export interface ExecutionPlan {
  waves: number[][];
  warnings: string[];
  efficiency: number;
}

export const useExecutionPlanner = () => {
  const scriptMap = new Map<number, VulnerabilityScript>();
  const inDegree = new Map<number, number>();
  const graph = new Map<number, number[]>();

  const warnings: string[] = [];
  const waves: number[][] = [];

  const loadScripts = (scripts: VulnerabilityScript[]) => {
    scriptMap.clear();
    inDegree.clear();
    graph.clear();
    warnings.length = 0;
    waves.length = 0;

    scripts.forEach((script) => {
      scriptMap.set(script.scriptId, script);
      inDegree.set(script.scriptId, 0);
      graph.set(script.scriptId, []);
    });
  };

  const buildGraph = (scripts: VulnerabilityScript[]) => {
    scripts.forEach((script) => {
      script.dependencies.forEach((dep) => {
        if (!scriptMap.has(dep)) {
          warnings.push(
            `Script ${script.scriptId} depends on missing script ${dep}`
          );
          return;
        }

        graph.get(dep)!.push(script.scriptId);

        const current = inDegree.get(script.scriptId) ?? 0;
        inDegree.set(script.scriptId, current + 1);
      });
    });
  };

  const buildWaves = () => {
    let queue: number[] = [];

    // First wave
    inDegree.forEach((deg, id) => {
      if (deg === 0) queue.push(id);
    });

    while (queue.length) {
      const currentWave: number[] = [...queue];
      waves.push(currentWave);

      const nextQueue: number[] = [];

      queue.forEach((node) => {
        const neighbors = graph.get(node) || [];

        neighbors.forEach((neighbor) => {
          const newDegree = (inDegree.get(neighbor) || 0) - 1;
          inDegree.set(neighbor, newDegree);

          if (newDegree === 0) {
            nextQueue.push(neighbor);
          }
        });
      });

      queue = nextQueue;
    };
  };

  const calculateEfficiency = () => {
    const totalScripts = scriptMap.size;
    const maxWaveSize = Math.max(...waves.map(w => w.length), 1);

    if (!totalScripts) return 0;

    return Number(
      (totalScripts / (waves.length * maxWaveSize)).toFixed(2)
    );
  };

  const buildPlan = (scripts: VulnerabilityScript[]): ExecutionPlan => {
    loadScripts(scripts);
    buildGraph(scripts);
    buildWaves();

    return {
      waves,
      warnings,
      efficiency: calculateEfficiency(),
    };
  };

  return {
    buildPlan,
  };
};