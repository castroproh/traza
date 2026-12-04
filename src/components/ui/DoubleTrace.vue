<script setup lang="ts">
export interface DoubleTraceRow {
  label: string;
  expected: string;
  observed: string;
  matches: boolean;
  note?: string;
}
</script>
