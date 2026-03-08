const createElement = (arr) => {
  const htmlElements = arr.map((el) => `<span class="btn">${el}</span>`);
  return htmlElements.join(" ");
};

function pronounceWord(word) {
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = "en-EN"; // English
  window.speechSynthesis.speak(utterance);
}

const manageSpinner = (status) => {
  if (status == true) {
    document.getElementById("spinner").classList.remove("hidden");
    document.getElementById("word-container").classList.add("hidden");
  } else {
    document.getElementById("word-container").classList.remove("hidden");
    document.getElementById("spinner").classList.add("hidden");
  }
};

const loadLessons = () => {
  fetch("https://openapi.programming-hero.com/api/levels/all")
    .then((res) => res.json())
    .then((data) => displayLessons(data.data));
};

const removeActive = () => {
  const lessonButtons = document.querySelectorAll(".lesson-btn");
  lessonButtons.forEach((btn) => {
    btn.classList.remove("btn-active");
  });
};

const loadLevelWord = (id) => {
  manageSpinner(true);
  const url = `https://openapi.programming-hero.com/api/level/${id}`;
  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      removeActive();
      const clickBtn = document.getElementById(`lesson-btn-${id}`);
      clickBtn.classList.add("btn-active");
      displayLevelWord(data.data);
    });
};

const loadWordDetail = async (id) => {
  const url = `https://openapi.programming-hero.com/api/word/${id}`;
  const res = await fetch(url);
  const details = await res.json();
  displayWordDetails(details.data);
};

const displayWordDetails = (word) => {
  const detailsBox = document.getElementById("details-container");
  detailsBox.innerHTML = `
    <div class="">
            <h1 class="text-3xl font-semibold">
              ${word.word} ( <i class="fa-solid fa-microphone-lines"></i> :${word.pronunciation} )
            </h1>
          </div>

          <div class="">
            <h2 class="text-xl font-semibold mb-2">Meaning</h2>
            <p class="font-medium font-bangla">${word.meaning}</p>
          </div>

          <div class="">
            <h2 class="text-xl font-semibold mb-2">Example</h2>
            <p class="font-medium">${word.sentence}</p>
          </div>

          <div class="">
            <h2 class="text-xl font-semibold font-bangla mb-2">
              সমার্থক শব্দ গুলো
            </h2>
            <div class="">${createElement(word.synonyms)}</div>
          </div>
    `;
  document.getElementById("my_modal_5").showModal();
};

const displayLevelWord = (words) => {
  const wordContainer = document.getElementById("word-container");
  wordContainer.innerHTML = "";

  if (words.length === 0) {
    wordContainer.innerHTML = `
        <div class="text-center col-span-full py-10 space-y-4">
            <img class="mx-auto" src="./assets/alert-error.png" alt="">
            <p class="font-bangla text-xl text-[#79716B]">এই Lesson এ এখনো কোন Vocabulary যুক্ত করা হয়নি।</p>
            <p class="font-bangla font-medium text-4xl">নেক্সট / Previous Lesson এ যান।</p>
        </div>
    `;
    manageSpinner(false);
    return;
  }

  words.forEach((word) => {
    const card = document.createElement("div");
    card.innerHTML = `
        <div
        class="bg-white rounded-lg shadow-sm text-center py-10 px-5 ml-10 mr-10 space-y-4 h-[100%]"
      >
        <h2 class="text-2xl font-bold">${word.word ? word.word : "শব্দ পাওয়া যায়নি"}</h2>
        <p class="font-medium">Meaning /Pronounciation</p>
        <div class="text-2xl font-semibold font-bangla">"${word.meaning ? word.meaning : "অর্থ পাওয়া যায়নি"} / ${word.pronunciation ? word.pronunciation : "উচ্চারণ পাওয়া যায়নি"}"</div>
        <div class="flex justify-between items-center mt-5">
          <button onClick="loadWordDetail(${word.id})" class="btn bg-[#1A91FF10] hover:bg-[#1A91FF80] rounded-sm">
            <i class="fa-solid fa-circle-info"></i>
          </button>
          <button onclick="pronounceWord('${word.word}')" class="btn bg-[#1A91FF10] hover:bg-[#1A91FF80] rounded-sm">
            <i class="fa-solid fa-volume-high"></i>
          </button>
        </div>
      </div>
        `;
    wordContainer.appendChild(card);
  });
  manageSpinner(false);
};

const displayLessons = (lessons) => {
  // 1. get the container element
  const levelContainer = document.getElementById("level-container");
  levelContainer.innerHTML = "";

  // 2. get into every lesson
  for (let lesson of lessons) {
    // 3. create a div element
    const lessonDiv = document.createElement("div");
    lessonDiv.innerHTML = `
            <button id="lesson-btn-${lesson.level_no}" 
            onclick="loadLevelWord(${lesson.level_no})" class="btn btn-outline btn-primary lesson-btn">
                <i class="fa-solid fa-book-open"></i> Lessons - ${lesson.level_no}
            </button>`;

    // 4. append the div to the container
    levelContainer.append(lessonDiv);
  }
};

loadLessons();

document.getElementById("btn-search").addEventListener("click", () => {
  removeActive();
  const input = document.getElementById("input-search");
  const searchValue = input.value.trim().toLowerCase();
  console.log(searchValue);

  fetch("https://openapi.programming-hero.com/api/words/all")
    .then((res) => res.json())
    .then((data) => {
      const allWords = data.data;
      const filteredWords = allWords.filter((word) =>
        word.word.toLowerCase().includes(searchValue),
      );

      displayLevelWord(filteredWords);
    });
});
