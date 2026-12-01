interface Props {
  activeSwitchCount: number;
  warningSwitchCount: number;
  triggeredSwitchCount: number;
}

// Three counts on one ruled line: how many switches are active, in warning, and triggered.
export default function SwitchSummaryCards({ activeSwitchCount, warningSwitchCount, triggeredSwitchCount }: Props) {
  return (
    <dl className="counts">
      <div className="blue"><dt>Active</dt><dd>{activeSwitchCount}</dd></div>
      <div className={warningSwitchCount > 0 ? 'warn' : undefined}><dt>Warning</dt><dd>{warningSwitchCount}</dd></div>
      <div className={triggeredSwitchCount > 0 ? 'bad' : undefined}><dt>Triggered</dt><dd>{triggeredSwitchCount}</dd></div>
    </dl>
  );
}
