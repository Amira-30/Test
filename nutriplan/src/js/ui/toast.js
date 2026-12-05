// Tiny wrapper around SweetAlert2 with a plain-DOM fallback
// (so notifications still work if the CDN script is blocked).
export class Toast {
  static show(message, icon = 'success') {
    if (window.Swal) {
      window.Swal.fire({ toast: true, position: 'top-end', icon, title: message, showConfirmButton: false, timer: 2200, timerProgressBar: true });
      return;
    }
    const el = document.createElement('div');
    el.className = 'toast-fallback';
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }
}
