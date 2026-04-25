<script setup lang="ts">
import { ref } from "vue";
import { useExecutionPlanner } from "@/utils/executionPlanner";
import { useExecutionRunner } from "@/utils/executionRunner";

const planner = useExecutionPlanner();
const runner = useExecutionRunner();

const input = ref(`[
  { "scriptId": 1, "dependencies": [] },
  { "scriptId": 2, "dependencies": [1] },
  { "scriptId": 3, "dependencies": [1, 2] },
  { "scriptId": 4, "dependencies": [99] }
]`);
const result = ref<any>(null);
const executionState = ref<Record<number, string>>({});
const isRunning = ref(false);

const generatePlan = () => {
  try {
    const parsed = JSON.parse(input.value);
    result.value = planner.buildPlan(parsed);
  } catch {
    result.value = null;
  }
};

const run = async () => {
  if (!result.value) return;

  isRunning.value = true;

  await runner.runPlan(result.value.waves, (state) => {
    executionState.value = state;
  });

  isRunning.value = false;
};
</script>

<template>
  <div class="planner">
    <h2 class="title">Execution Planner</h2>

    <textarea
      v-model="input"
      rows="10"
      class="textarea"
      placeholder="Insert JSON here..."
    />

    <div class="actions">
      <button class="btn primary" @click="generatePlan">
        Generate Plan
      </button>

      <button
        class="btn success"
        @click="run"
        :disabled="isRunning || !result"
      >
        {{ isRunning ? "Running..." : "Run" }}
      </button>
    </div>

    <div v-if="result" class="result">
      <div
        v-for="(wave, i) in result.waves"
        :key="i"
        class="wave"
      >
        <div class="wave-title">
          Wave {{ Number(i) + 1 }}
        </div>

        <div class="scripts">
          <span
            v-for="id in wave"
            :key="id"
            class="script"
            :class="executionState[id] || 'pending'"
          >
            {{ id }}
          </span>
        </div>
      </div>

      <div v-if="result.warnings.length" class="warnings">
        <div
          v-for="(w, i) in result.warnings"
          :key="i"
          class="warning"
        >
          {{ w }}
        </div>
      </div>

      <div class="efficiency">
        Efficiency: <strong>{{ result.efficiency }}</strong>
      </div>
    </div>
  </div>
</template>


<style scoped>
.planner {
  max-width: 700px;
  margin: 30px auto;
  font-family: system-ui, sans-serif;
}

/* title */
.title {
  margin-bottom: 12px;
}

/* textarea */
.textarea {
  width: 100%;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #444;
  background: #1e1e1e;
  color: #fff;
  margin-bottom: 12px;
  resize: vertical;
}

/* buttons */
.actions {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.btn {
  padding: 8px 14px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-weight: 500;
  transition: 0.2s;
}

.btn.primary {
  background: #3b82f6;
  color: white;
}

.btn.success {
  background: #22c55e;
  color: white;
}

.btn:hover {
  opacity: 0.9;
}

.btn:disabled {
  background: #555;
  cursor: not-allowed;
}

/* result */
.result {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* wave */
.wave {
  padding: 12px;
  border-radius: 10px;
  background: #2a2a2a;
}

.wave-title {
  margin-bottom: 8px;
  font-weight: 600;
  color: white;
}

/* scripts */
.scripts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.script {
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 14px;
  color: white;
}

/* statuses */
.script.pending {
  background: #6b7280;
}

.script.running {
  background: #f59e0b;
}

.script.done {
  background: #22c55e;
}

/* warnings */
.warnings {
  margin-top: 10px;
}

.warning {
  color: #facc15;
}

/* efficiency */
.efficiency {
  margin-top: 10px;
}
</style>