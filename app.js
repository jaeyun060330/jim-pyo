const storageKey = "jim-pyo-v1";
const common = ["휴대폰 충전기", "지갑", "신분증"];
const tripItems = {
  domestic: ["교통편 예약 내역", "보조 배터리"],
  international: ["여권", "항공권", "여행용 어댑터", "숙소 예약 내역"],
  camping: ["텐트", "침낭", "랜턴", "쓰레기 봉투"],
  beach: ["수영복", "선크림", "수건", "방수팩"],
};
const durationItems = {
  short: ["물병"],
  medium: ["여벌 옷", "속옷", "세면도구"],
  long: ["여벌 옷", "속옷", "세면도구", "빨래 주머니"],
};

const tripForm = document.querySelector("#trip-form");
const itemForm = document.querySelector("#item-form");
const tripType = document.querySelector("#type");
const tripDays = document.querySelector("#days");
const itemInput = document.querySelector("#item");
const list = document.querySelector("#items");
const count = document.querySelector("#count");
const progress = document.querySelector("#progress");
const feedback = document.querySelector("#feedback");
const storageNote = document.querySelector("#storage-note");
const empty = document.querySelector("#empty");
let items = [];

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) {
    items = saved.items;
    tripType.value = saved.type;
    tripDays.value = saved.days;
  }
} catch {
  storageNote.hidden = false;
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      items,
      type: tripType.value,
      days: tripDays.value,
    }));
    storageNote.hidden = true;
  } catch {
    storageNote.hidden = false;
  }
}

function updateProgress() {
  const packed = items.filter(item => item.packed).length;
  count.textContent = packed + " / " + items.length + "개 완료";
  progress.max = Math.max(items.length, 1);
  progress.value = packed;
  empty.hidden = items.length > 0;
}

function renderList() {
  list.replaceChildren();
  for (const item of items) {
    const row = document.createElement("li");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.packed;
    checkbox.addEventListener("change", () => {
      item.packed = checkbox.checked;
      updateProgress();
      save();
    });
    const name = document.createElement("span");
    name.textContent = item.name;
    label.append(checkbox, name);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove";
    remove.textContent = "삭제";
    remove.setAttribute("aria-label", item.name + " 삭제");
    remove.addEventListener("click", () => {
      const next = row.nextElementSibling || row.previousElementSibling;
      items = items.filter(entry => entry !== item);
      row.remove();
      updateProgress();
      save();
      feedback.textContent = item.name + "을(를) 삭제했어요.";
      (next?.querySelector(".remove") || itemInput).focus();
    });
    row.append(label, remove);
    list.append(row);
  }
  updateProgress();
}

function addItems(names) {
  const existing = new Set(items.map(item => item.name.toLocaleLowerCase()));
  const newNames = names.filter(name => !existing.has(name.toLocaleLowerCase()));
  items.push(...newNames.map(name => ({ name, packed: false })));
  renderList();
  save();
  return newNames.length;
}

tripForm.addEventListener("submit", event => {
  event.preventDefault();
  const added = addItems([...common, ...tripItems[tripType.value], ...durationItems[tripDays.value]]);
  feedback.textContent = added ? "추천 물품 " + added + "개를 추가했어요." : "추천 물품이 이미 목록에 있어요.";
  itemInput.focus();
});

tripForm.addEventListener("change", save);

itemForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = itemInput.value.trim();
  if (!name) {
    feedback.textContent = "물품 이름을 입력해 주세요.";
  } else if (addItems([name])) {
    feedback.textContent = name + "을(를) 추가했어요.";
    itemInput.value = "";
  } else {
    feedback.textContent = "이미 목록에 있는 물품이에요.";
  }
  itemInput.focus();
});

renderList();

