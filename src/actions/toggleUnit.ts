import { printSuccess } from "../presentation/output";
import { toggleUnit as switchUnit } from "../storage/settingsStorage";
import { unitLabel } from "../utils/format";

export async function toggleUnit(): Promise<void> {
  const unit = await switchUnit();
  printSuccess(`\nUnidad actualizada: ${unitLabel(unit)}`);
}
