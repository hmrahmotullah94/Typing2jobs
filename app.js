let deferredInstallPrompt = null;

const pwaBar = document.getElementById("pwaBar");
const installButton = document.getElementById("installButton");
const pwaStatus = document.getElementById("pwaStatus");

function isAppStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

function showInstallBar(text) {
  if (isAppStandalone()) {
    if (pwaBar) pwaBar.hidden = true;
    return;
  }
  if (pwaBar) pwaBar.hidden = false;
  if (installButton) {
    installButton.style.display = "";
    installButton.disabled = false;
  }
  if (pwaStatus && text) {
    pwaStatus.textContent = text;
  }
}

function hideInstallBar() {
  if (pwaBar) pwaBar.hidden = true;
}

// শুরুতে ইনস্টল বার লুকিয়ে রাখা
hideInstallBar();

// অ্যাপ ইতিমধ্যে ইনস্টল করা থাকলে বার দেখাবেন না
if (isAppStandalone()) {
  hideInstallBar();
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  showInstallBar("অ্যাপটি ডিভাইসে ইনস্টল করার জন্য প্রস্তুত");
});

if (installButton) {
  installButton.addEventListener("click", async () => {
    if (!deferredInstallPrompt) {
      const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
      showInstallBar(
        isIos
          ? "iPhone/iPad-এ Safari-এর Share বাটন থেকে 'Add to Home Screen' চাপুন।"
          : "ব্রাউজার মেনু থেকে 'Install App' বা 'Add to Home screen' নির্বাচন করুন।"
      );
      return;
    }

    installButton.disabled = true;
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;

    if (choice.outcome === "accepted") {
      if (pwaStatus) pwaStatus.textContent = "অ্যাপ ইনস্টল সফল হয়েছে!";
      setTimeout(hideInstallBar, 2500);
    } else {
      if (pwaStatus) pwaStatus.textContent = "ইনস্টল বাতিল করা হয়েছে।";
      installButton.disabled = false;
    }
  });
}

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  if (pwaStatus) pwaStatus.textContent = "Typing Jobs অ্যাপ সফলভাবে ইনস্টল হয়েছে!";
  if (pwaBar) {
    pwaBar.hidden = false;
    setTimeout(hideInstallBar, 2500);
  }
});

// অফলাইন/অনলাইন হলে ইনস্টল বার না লুকিয়ে শুধু স্ট্যাটাস আপডেট করুন (যদি বার দৃশ্যমান থাকে)
window.addEventListener("online", () => {
  if (pwaBar && !pwaBar.hidden && deferredInstallPrompt) {
    pwaStatus.textContent = "অ্যাপটি ডিভাইসে ইনস্টল করার জন্য প্রস্তুত";
  }
  if (typeof fetchOnlineLeaderboard === "function") {
    fetchOnlineLeaderboard();
  }
});

window.addEventListener("offline", () => {
  if (pwaBar && !pwaBar.hidden) {
    pwaStatus.textContent = "অফলাইন মোড চালু (ইনস্টল বাটন সক্রিয়)";
  }
});
