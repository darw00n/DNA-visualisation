/**
 * Caption - Stage-based captions that change by epoch
 */

import { useTrainingStore } from '../state/useTrainingStore';
import { getStageCaption } from '../vis/mapping';
import '../components/Caption.css';

export function Caption() {
  const currentMetrics = useTrainingStore((state) => state.currentMetrics);

  if (!currentMetrics) return null;

  const caption = getStageCaption(currentMetrics.epoch);

  return (
    <div className="caption">
      <div className="caption-text">{caption}</div>
    </div>
  );
}
