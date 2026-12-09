import { useCallback, useEffect, useReducer, useState } from 'react';
import { ArrangerCanvas } from '../components/arranger/ArrangerCanvas';
import {
  ARRANGEMENT_STYLES,
  DEPTH_RANGE,
  FLOWER_COLORS,
  FLOWER_KINDS,
  arrangementReducer,
  findFreeSpot,
  initialArrangement,
  type ArrangementStyle,
  type FlowerKind,
  type PlacedStem,
  type Placement,
} from '../lib/bouquetArranger';
import { button, container, pageHeader } from '../styles/ui';

const KIND_ORDER: FlowerKind[] = ['rose', 'gerbera', 'tulip', 'daisy'];
const STYLE_ORDER: ArrangementStyle[] = ['front', 'round'];
const groupTitle = 'font-body text-sm font-medium text-forest';
const choiceButton = (selected: boolean) =>
  `inline-flex min-h-11 items-center rounded-sm border px-[0.85rem] py-[0.4rem] text-sm transition-[background-color,border-color,color] ${
    selected
      ? 'border-forest bg-forest font-medium text-ivory hover:bg-forest-hover'
      : 'border-control-border text-ink hover:border-forest hover:bg-sage hover:text-forest'
  }`;

function colorName(stem: PlacedStem) {
  if (!FLOWER_KINDS[stem.kind].colorable) {
    return 'white';
  }
  return FLOWER_COLORS.find((swatch) => swatch.hex === stem.color)?.name.toLowerCase() ?? 'custom';
}

function isTextEntry(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches('input, textarea, select'))
  );
}

export function ArrangePage() {
  const [{ style, stems, selectedId }, dispatch] = useReducer(arrangementReducer, initialArrangement);
  const [kind, setKind] = useState<FlowerKind>('rose');
  const [color, setColor] = useState<string>(FLOWER_COLORS[0].hex);
  const [showGuides, setShowGuides] = useState(true);
  const [announcement, setAnnouncement] = useState('');

  const selected = stems.find((stem) => stem.id === selectedId);

  useEffect(() => {
    document.title = 'Arrange a Bouquet | PerennialHaven';
  }, []);

  const select = useCallback(
    (id: number | null) => {
      dispatch({ type: 'select', id });
      const stem = stems.find((s) => s.id === id);
      if (stem) {
        setAnnouncement(`${FLOWER_KINDS[stem.kind].label} selected.`);
      }
    },
    [stems],
  );

  const nudgeDepth = useCallback(
    (direction: 1 | -1) => {
      if (selectedId !== null) {
        dispatch({ type: 'nudgeDepth', id: selectedId, direction });
        setAnnouncement(direction === 1 ? 'Brought forward.' : 'Pushed back.');
      }
    },
    [selectedId],
  );

  const removeStem = (stem: PlacedStem) => {
    dispatch({ type: 'remove', id: stem.id });
    setAnnouncement(`${FLOWER_KINDS[stem.kind].label} removed.`);
  };

  useEffect(() => {
    if (!selected) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dispatch({ type: 'select', id: null });
      } else if ((event.key === 'Delete' || event.key === 'Backspace') && !isTextEntry(event.target)) {
        event.preventDefault();
        removeStem(selected);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  const place = useCallback(
    (placement: Placement) => {
      dispatch({ type: 'place', kind, color, placement, seed: Math.random() });
      setAnnouncement(`${FLOWER_KINDS[kind].label} added.`);
    },
    [kind, color],
  );

  const placeAnywhere = () => {
    const spot = findFreeSpot(style, kind, stems);
    if (spot) {
      place(spot);
    } else {
      setAnnouncement(`No room left for another ${FLOWER_KINDS[kind].label.toLowerCase()}.`);
    }
  };

  const counts = KIND_ORDER.map((k) => ({
    kind: k,
    count: stems.filter((stem) => stem.kind === k).length,
  })).filter((entry) => entry.count > 0);

  return (
    <>
      <section className={pageHeader.root}>
        <div className={container}>
          <h1 className={pageHeader.title}>Arrange a Bouquet</h1>
          <p className={pageHeader.lead}>
            Pick a style and a flower, then click the outlined surface to place it. Every stem
            gathers at the ribbon, the way florists tie a bouquet, and the wrap grows to fit.
          </p>
        </div>
      </section>

      <section className="py-section-md" aria-label="Bouquet arranger">
        <div className={container}>
          <div className="grid grid-cols-[1fr] items-start gap-[clamp(1.75rem,3.5vw,3rem)] min-[62rem]:grid-cols-[minmax(0,1.55fr)_minmax(18rem,1fr)]">
            <div className="min-w-0">
              <ArrangerCanvas
                style={style}
                stems={stems}
                kind={kind}
                color={color}
                showGuides={showGuides}
                selectedId={selected?.id ?? null}
                onPlace={place}
                onSelect={select}
                onNudgeDepth={nudgeDepth}
              />
            </div>

            <aside className="flex min-w-0 flex-col gap-7" aria-label="Arranging tools">
              <div className="flex flex-col gap-[0.65rem]">
                <h2 className={groupTitle}>Style</h2>
                <div className="flex flex-wrap gap-2">
                  {STYLE_ORDER.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={choiceButton(style === s)}
                      aria-pressed={style === s}
                      onClick={() => {
                        dispatch({ type: 'setStyle', style: s });
                        setAnnouncement(`${ARRANGEMENT_STYLES[s].label} style. Bouquet cleared.`);
                      }}
                    >
                      {ARRANGEMENT_STYLES[s].label}
                    </button>
                  ))}
                </div>
                <p className="text-sm text-brown">
                  {style === 'front'
                    ? 'Flowers face the viewer at different heights, framed by a tall wrap behind.'
                    : 'Flowers fan out evenly in a rounded dome inside a cone wrap.'}
                </p>
              </div>

              <div className="flex flex-col gap-[0.65rem]">
                <h2 className={groupTitle}>Flower</h2>
                <div className="flex flex-wrap gap-2">
                  {KIND_ORDER.map((k) => (
                    <button
                      key={k}
                      type="button"
                      className={choiceButton(kind === k)}
                      aria-pressed={kind === k}
                      onClick={() => setKind(k)}
                    >
                      {FLOWER_KINDS[k].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-[0.65rem]">
                <h2 className={groupTitle}>Color</h2>
                {FLOWER_KINDS[kind].colorable ? null : (
                  <p className="text-sm text-brown">Daisy sprigs come in white.</p>
                )}
                <div className="flex flex-wrap gap-2">
                  {FLOWER_COLORS.map((swatch) => {
                    const selected = color === swatch.hex;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        className={`inline-flex size-11 items-center justify-center rounded-sm border transition-[border-color] disabled:opacity-48 ${
                          selected ? 'border-forest ring-2 ring-forest' : 'border-control-border not-disabled:hover:border-forest'
                        }`}
                        aria-pressed={selected}
                        disabled={!FLOWER_KINDS[kind].colorable}
                        aria-label={swatch.name}
                        title={swatch.name}
                        onClick={() => setColor(swatch.hex)}
                      >
                        <span
                          className="size-7 rounded-sm border border-rule"
                          style={{ backgroundColor: swatch.hex }}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-[0.65rem]">
                <button type="button" className={button.primary} onClick={placeAnywhere}>
                  Add to a free spot
                </button>
                <button
                  type="button"
                  className={button.ghost}
                  disabled={stems.length === 0}
                  onClick={() => {
                    dispatch({ type: 'removeLast' });
                    setAnnouncement('Last flower removed.');
                  }}
                >
                  Remove last
                </button>
                <button
                  type="button"
                  className={button.ghost}
                  disabled={stems.length === 0}
                  onClick={() => {
                    dispatch({ type: 'clear' });
                    setAnnouncement('Bouquet cleared.');
                  }}
                >
                  Clear
                </button>
              </div>

              <label className="inline-flex min-h-11 items-center gap-3 text-sm text-ink">
                <input
                  type="checkbox"
                  className="size-4 accent-forest"
                  checked={showGuides}
                  onChange={(event) => setShowGuides(event.target.checked)}
                />
                Show placement guide
              </label>

              {selected ? (
                <div className="flex flex-col gap-[0.65rem] border-t border-rule pt-6">
                  <h2 className={groupTitle}>Selected</h2>
                  <p className="text-sm text-ink">
                    {FLOWER_KINDS[selected.kind].label} in {colorName(selected)}
                  </p>
                  <div className="flex flex-wrap gap-[0.65rem]">
                    <button
                      type="button"
                      className={button.ghost}
                      disabled={selected.depth >= DEPTH_RANGE.max}
                      onClick={() => nudgeDepth(1)}
                    >
                      Bring forward
                    </button>
                    <button
                      type="button"
                      className={button.ghost}
                      disabled={selected.depth <= DEPTH_RANGE.min}
                      onClick={() => nudgeDepth(-1)}
                    >
                      Push back
                    </button>
                    <button type="button" className={button.ghost} onClick={() => removeStem(selected)}>
                      Remove
                    </button>
                    <button
                      type="button"
                      className={button.ghost}
                      onClick={() => dispatch({ type: 'select', id: null })}
                    >
                      Deselect
                    </button>
                  </div>
                  <p className="text-sm text-brown">Scroll over the canvas to move it forward or back.</p>
                </div>
              ) : null}

              <div className="flex flex-col gap-[0.65rem] border-t border-rule pt-6">
                <h2 className={groupTitle}>Your bouquet</h2>
                {counts.length === 0 ? (
                  <p className="text-sm text-brown">No flowers yet.</p>
                ) : (
                  <ul className="flex flex-col gap-1 text-sm text-ink">
                    {counts.map(({ kind: k, count }) => (
                      <li key={k} className="tabular-nums">
                        {count} × {FLOWER_KINDS[k].label}
                      </li>
                    ))}
                    <li className="mt-1 font-medium text-forest tabular-nums">
                      {stems.length} stems in total
                    </li>
                  </ul>
                )}
              </div>

              <div className="flex flex-col gap-[0.65rem]">
                <h2 className={groupTitle}>How it works</h2>
                <ul className="flex list-disc flex-col gap-[0.4rem] pl-[1.15rem] text-sm text-ink">
                  <li>Click the outlined surface to place the chosen flower</li>
                  <li>Click a placed flower to select it</li>
                  <li>Higher on the surface means a longer stem</li>
                  <li>A red preview means it would crowd another bloom</li>
                  <li>Drag to rotate, scroll or pinch to zoom</li>
                </ul>
              </div>

              <p className="sr-only" role="status" aria-live="polite">
                {announcement}
              </p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
