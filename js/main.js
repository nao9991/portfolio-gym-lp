/* ==========================================================
   FORGE - パーソナルジムLP
   機能: ヘッダー背景切替 / ハンバーガーメニュー /
         スクロールフェードイン / 数字カウントアップ /
         フォームバリデーション（デモ送信）
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initHamburger();
  initReveal();
  initCounters();
  initForm();
});

/* ---------- ヘッダー: スクロールで背景を付ける ---------- */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- ハンバーガーメニュー ---------- */
function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('global-nav');
  if (!hamburger || !nav) return;

  const close = () => {
    hamburger.classList.remove('is-open');
    nav.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'メニューを開く');
  };

  hamburger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    hamburger.classList.toggle('is-open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    hamburger.setAttribute('aria-label', isOpen ? 'メニューを閉じる' : 'メニューを開く');
  });

  // メニュー内のリンクを押したら閉じる
  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', close);
  });
}

/* ---------- スクロールフェードイン ---------- */
function initReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (targets.length === 0) return;

  // IntersectionObserver 非対応環境ではすべて表示
  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  targets.forEach((el) => observer.observe(el));
}

/* ---------- 数字カウントアップ ---------- */
function initCounters() {
  const counters = document.querySelectorAll('.js-counter');
  if (counters.length === 0) return;

  const animate = (el) => {
    const target = Number(el.dataset.target);
    const isDecimal = el.dataset.decimal === '1';
    const duration = 1500; // ミリ秒
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      // easeOutCubic で終盤をゆっくりに
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;

      if (isDecimal) {
        // data-decimal="1" のときは 58 → 5.8 のように1桁下げて表示
        el.textContent = (value / 10).toFixed(1);
      } else {
        el.textContent = Math.round(value).toLocaleString();
      }

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animate);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  counters.forEach((el) => observer.observe(el));
}

/* ---------- お問い合わせフォーム（デモ） ---------- */
function initForm() {
  const form = document.getElementById('contact-form');
  const success = document.getElementById('form-success');
  if (!form || !success) return;

  const showError = (input, message) => {
    const error = form.querySelector(`[data-error-for="${input.id}"]`);
    const hasError = Boolean(message);
    input.classList.toggle('is-invalid', hasError);
    // スクリーンリーダーにもエラー状態を伝える
    if (hasError) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
    if (error) error.textContent = message || '';
  };

  const validators = {
    name: (value) => {
      if (value.trim() === '') return 'お名前を入力してください。';
      return '';
    },
    email: (value) => {
      if (value.trim() === '') return 'メールアドレスを入力してください。';
      // 簡易チェック: 文字@文字.文字 の形式
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return 'メールアドレスの形式が正しくありません。';
      }
      return '';
    },
  };

  // 入力中にエラーを解消したら即時にメッセージを消す
  Object.keys(validators).forEach((id) => {
    const input = form.querySelector(`#${id}`);
    if (!input) return;
    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) {
        showError(input, validators[id](input.value));
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    let firstInvalid = null;
    Object.keys(validators).forEach((id) => {
      const input = form.querySelector(`#${id}`);
      if (!input) return;
      const message = validators[id](input.value);
      showError(input, message);
      if (message && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    // デモのため実送信はせず、完了メッセージに切り替える
    form.hidden = true;
    success.hidden = false;
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    // スクリーンリーダーに完了を通知するためフォーカスを移す
    success.focus({ preventScroll: true });
  });
}
