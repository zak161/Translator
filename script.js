const arabicText = document.getElementById("arabicText");
const translateBtn = document.getElementById("translateBtn");
const clearBtn = document.getElementById("clearBtn");
const statusBox = document.getElementById("status");

const targets = {
  english: { lang: "en", dir: "ltr" },
  french: { lang: "fr", dir: "ltr" },
  german: { lang: "de", dir: "ltr" },
  spanish: { lang: "es", dir: "ltr" },
  russian: { lang: "ru", dir: "ltr" },
  chinese: { lang: "zh-CN", dir: "ltr" },
  japanese: { lang: "ja", dir: "ltr" }
};

const defaultPlaceholder = "ستظهر الترجمة هنا...";
const loadingPlaceholder = "جاري الترجمة...";
const failedText = "فشلت الترجمة";

function setStatus(message) {
  statusBox.textContent = message;
}

function setResult(id, text, dir = "ltr") {
  const element = document.getElementById(id);
  element.textContent = text;
  element.style.direction = dir;
  element.style.textAlign = dir === "rtl" ? "right" : "left";
}

function resetResults() {
  Object.entries(targets).forEach(([id, config]) => {
    setResult(id, defaultPlaceholder, config.dir);
  });
}

function setLoadingResults() {
  Object.entries(targets).forEach(([id, config]) => {
    setResult(id, loadingPlaceholder, config.dir);
  });
}

async function translateText(text, lang) {
  const url =
    "https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=" +
    lang +
    "&dt=t&q=" +
    encodeURIComponent(text);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Translation request failed");
  }

  const data = await response.json();
  return data?.[0]?.map((item) => item[0]).join("") || "";
}

translateBtn.addEventListener("click", async () => {
  const text = arabicText.value.trim();

  if (!text) {
    setStatus("يرجى إدخال النص العربي أولاً");
    return;
  }

  translateBtn.disabled = true;
  clearBtn.disabled = true;

  setStatus("جاري الترجمة...");
  setLoadingResults();

  const tasks = Object.entries(targets).map(async ([id, config]) => {
    try {
      const translation = await translateText(text, config.lang);
      setResult(id, translation || failedText, config.dir);
    } catch (error) {
      setResult(id, failedText, config.dir);
    }
  });

  await Promise.all(tasks);

  translateBtn.disabled = false;
  clearBtn.disabled = false;
  setStatus("تمت الترجمة بنجاح");
});

clearBtn.addEventListener("click", () => {
  arabicText.value = "";
  resetResults();
  setStatus("");
});

document.querySelectorAll(".copy-btn").forEach((button) => {
  button.addEventListener("click", async () => {
    const id = button.dataset.target;
    const text = document.getElementById(id).textContent.trim();

    if (
      !text ||
      text === defaultPlaceholder ||
      text === failedText ||
      text === loadingPlaceholder
    ) {
      setStatus("لا يوجد نص لنسخه");
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      setStatus("تم النسخ");
    } catch (error) {
      const tempInput = document.createElement("textarea");
      tempInput.value = text;
      document.body.appendChild(tempInput);
      tempInput.select();

      try {
        document.execCommand("copy");
        setStatus("تم النسخ");
      } catch {
        setStatus("فشل النسخ");
      }

      document.body.removeChild(tempInput);
    }
  });
});

resetResults();