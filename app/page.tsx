'use client';

import { CostTracker } from '@/components/footer/CostTracker';
import { HistoryDrawer } from '@/components/history/HistoryDrawer';
import { ColorPresetBar } from '@/components/library/ColorPresetBar';
import { PreviewGrid } from '@/components/preview/PreviewGrid';
import { PromptBar } from '@/components/prompt/PromptBar';
import { SlotEditor } from '@/components/editor/SlotEditor';
import { useStudio } from '@/lib/state/studio-store';

export default function Page() {
  const selected = useStudio((state) => state.selected);
  const picks = useStudio((state) => state.picks);
  const selectedPick = picks.find((pick) => pick.platform === selected);

  return (
    <main className="studio-shell">
      <PromptBar />

      <div className="studio-body">
        <HistoryDrawer />

        <div className="studio-preview">
          <PreviewGrid />
        </div>

        <aside aria-label="Selected template editor" className="studio-aside">
          <ColorPresetBar />
          {selected && selectedPick ? (
            <SlotEditor platform={selected} templateId={selectedPick.templateId} />
          ) : null}
        </aside>
      </div>

      <CostTracker />
    </main>
  );
}
