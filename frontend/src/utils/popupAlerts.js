let popupListener = null;
let pendingPopup = null;

const showPopup = (message, type = "success") => {
  const text = typeof message === "string"
    ? message
    : message?.message || String(message ?? "");

  const popup = { message: text, type };
  if (popupListener) popupListener(popup);
  else pendingPopup = popup;
};

export const subscribeToPopup = (listener) => {
  popupListener = listener;
  if (pendingPopup) {
    listener(pendingPopup);
    pendingPopup = null;
  }
  return () => {
    if (popupListener === listener) popupListener = null;
  };
};

export const toast = {
  success: (message) => showPopup(message, "success"),
  error: (message) => showPopup(message, "error"),
  info: (message) => showPopup(message, "info"),
  warning: (message) => showPopup(message, "error"),
  warn: (message) => showPopup(message, "error"),
};

export { showPopup };
