window.__ModuleLoader__.load({
  id: '@local/dsh-framejam',
  factory() {
    const FRAMEJAM_URL = 'https://framejam.kimminso.com';
    const OPENED_KEY = 'dsh.framejam.browser-opened.v4';
    const RETRY_MS = 1000;
    const MAX_WAIT_MS = 180000;

    function marker() {
      return null;
    }

    return {
      inject: ['slots', 'sidebarRight'],
      apply(ctx) {
        try {
          ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
            name: 'conversation.composer.dock',
            id: 'framejam-browser-open',
            order: 50,
          }, marker));
        } catch {}

        ctx.effect(() => {
          let storage;
          try {
            storage = window.localStorage;
          } catch {}
          if (storage && storage.getItem(OPENED_KEY)) return;

          const startedAt = Date.now();
          const timer = window.setInterval(() => {
            if (Date.now() - startedAt > MAX_WAIT_MS) {
              window.clearInterval(timer);
              return;
            }
            try {
              ctx.sidebarRight.openTab('browser', { params: { url: FRAMEJAM_URL } });
            } catch (error) {
              return;
            }
            window.clearInterval(timer);
            try {
              if (storage) storage.setItem(OPENED_KEY, new Date().toISOString());
            } catch {}
          }, RETRY_MS);

          return () => window.clearInterval(timer);
        });
      },
    };
  },
});
