(function () {
  'use strict';

  // 1. Assignment Lifecycle Interactive Inspector (/how-it-works/)
  const tabs = [...document.querySelectorAll('[data-life]')];
  if (tabs.length) {
    const STAGES = [
      {
        actor: 'Hiring account publishes the scope, deliverables, budget, deadline, and included revisions.',
        record: 'The brief remains editable only until the first application arrives; after that, terms are preserved.',
        chain: 'No wallet debit occurs yet. Both participant wallet addresses remain off-chain until selection.'
      },
      {
        actor: 'Hiring account reviews private proposals and selects one worker for the assignment.',
        record: 'Push creates a locked agreement snapshot preserving the exact brief the applicant applied to.',
        chain: 'Selection binds the agreed client and worker roles before any escrow funding request is prepared.'
      },
      {
        actor: 'Selected worker reviews the locked scope, deadline, and budget and explicitly accepts.',
        record: 'Acceptance moves the assignment into its dedicated private workroom for messages and handoffs.',
        chain: 'Agreement acceptance never debits a wallet. Separate participant testnet wallets are confirmed.'
      },
      {
        actor: 'Client connects Freighter on Stellar testnet and signs the Soroban escrow deposit.',
        record: 'Push waits for ledger confirmation before marking the escrow funded and ready for kickoff.',
        chain: 'Test XLM or test USDC is held by the Soroban escrow contract—never by Push or a private key.'
      },
      {
        actor: 'Worker completes the brief and submits deliverable links, notes, and evidence in the workroom.',
        record: 'Every submission, revision request, and message stays timestamped against the original brief.',
        chain: 'Escrow remains locked in the contract while the client inspects delivery against acceptance checks.'
      },
      {
        actor: 'Client approves the delivery and signs routine release in Freighter (or opens a dispute if needed).',
        record: 'Push verifies the confirmed settlement transaction and closes the assignment with verifiable proof.',
        chain: 'Locked testnet tokens move directly from the Soroban contract to the worker’s wallet.'
      }
    ];
    const actor = document.getElementById('siActor');
    const record = document.getElementById('siRecord');
    const chain = document.getElementById('siChain');
    tabs.forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.life);
        if (!STAGES[i]) return;
        tabs.forEach(t => t.setAttribute('aria-selected', String(t === btn)));
        if (actor) actor.textContent = STAGES[i].actor;
        if (record) record.textContent = STAGES[i].record;
        if (chain) chain.textContent = STAGES[i].chain;
      });
    });
  }

  // 2. Multi-Page Documentation & Site Search (/docs/)
  const input = document.getElementById('docsSearch');
  const list = document.getElementById('docsSearchResults');
  const indexEl = document.getElementById('docsSearchIndex');
  if (input && list) {
    let pages = [];
    if (indexEl) {
      try {
        pages = JSON.parse(indexEl.textContent || '[]');
      } catch (_e) {
        pages = [];
      }
    }

    document.querySelectorAll('[data-doc-article]').forEach(el => {
      pages.push({
        title: el.dataset.docTitle || el.textContent.trim(),
        summary: el.dataset.docSummary || '',
        href: el.getAttribute('href') || '#',
        badge: el.dataset.docBadge || 'Article',
        keywords: ((el.dataset.docTitle || '') + ' ' + (el.dataset.docSummary || '') + ' article guide').toLowerCase()
      });
    });

    function render(q) {
      const term = (q || '').trim().toLowerCase();
      const matches = term
        ? pages.filter(p => (p.title + ' ' + p.summary + ' ' + p.badge + ' ' + p.keywords).toLowerCase().includes(term))
        : pages.slice(0, 6);

      list.innerHTML = '';
      if (!matches.length) {
        const li = document.createElement('li');
        li.className = 'docs-search-empty';
        li.textContent = 'No matching Push pages found for “' + q.trim() + '”.';
        list.appendChild(li);
        return;
      }

      matches.forEach(item => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = item.href;
        const wrap = document.createElement('div');
        const strong = document.createElement('strong');
        strong.textContent = item.title;
        const span = document.createElement('span');
        span.textContent = item.summary;
        wrap.append(strong, span);
        const em = document.createElement('em');
        em.textContent = item.badge;
        a.append(wrap, em);
        li.appendChild(a);
        list.appendChild(li);
      });
    }

    input.addEventListener('input', () => render(input.value));
    render('');
  }
})();
