export default function ForumBanner() {
  return (
    <p className="rounded-xl border border-dashed border-line-strong bg-bg/40 px-4 py-3 text-sm text-muted">
      <strong className="text-ink">Preview.</strong> This is a mock-up of the MetaWiki forum. Threads marked <em>Sample</em> were written by
      the MetaWiki team to show how it will work. Anything you post is saved only in this browser, and nothing is sent anywhere, until
      accounts launch. For real conversations today, join the{' '}
      <a href="https://discord.gg/sZwwXgR5vf" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">community Discord</a>.
    </p>
  );
}
