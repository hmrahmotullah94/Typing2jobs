// ১. সার্ভিস ওয়ার্কার রেজিস্টার
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then((reg) => console.log("SW registered:", reg.scope))
      .catch((err) => console.log("SW registration failed:", err));
  });
}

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

function hideInstallBar() {
  if (pwaBar) {
    pwaBar.hidden = true;
  }
}

function showInstallBar(messageText) {
  if (isAppStandalone()) {
    hideInstallBar();
    return;
  }
  if (pwaBar) {
    pwaBar.hidden = false;
  }
  if (installButton) {
    installButton.disabled = false;
  }
  if (pwaStatus && messageText) {
    pwaStatus.textContent = messageText;
  }
}

// শুরুতে ইনস্টল বার লুকিয়ে রাখা
hideInstallBar();
if (isAppStandalone()) {
  hideInstallBar();
}

// ২. ব্রাউজার ইনস্টল প্রম্পট ক্যাপচার
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  showInstallBar("অ্যাপটি ডিভাইসে ইনস্টল করার জন্য প্রস্তুত");
});

// ৩. ইনস্টল বাটন ক্লিক হ্যান্ডলিং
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

// ৪. অ্যাপ ইনস্টল হয়ে গেলে
window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  if (pwaStatus) pwaStatus.textContent = "Typing Jobs অ্যাপ সফলভাবে ইনস্টল হয়েছে!";
  if (pwaBar) {
    pwaBar.hidden = false;
    setTimeout(hideInstallBar, 2500);
  }
});

// ৫. অনলাইনে ফিরলে লিডারবোর্ড আপডেট (অফলাইনে কোনো নোটিশ দেখানো হবে না)
window.addEventListener("online", () => {
  if (typeof fetchOnlineLeaderboard === "function") {
    fetchOnlineLeaderboard();
  }
});
