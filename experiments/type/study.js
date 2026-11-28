const faces = [
  { id: "archivo", name: "Archivo" },
  { id: "manrope", name: "Manrope" },
  { id: "inter", name: "Inter" },
  { id: "public-sans", name: "Public Sans" },
  { id: "space-grotesk", name: "Space Grotesk" },
  { id: "ibm-plex-sans", name: "IBM Plex Sans" },
];

const alternative = { id: "general-sans", name: "General Sans" };
const headlines = {
  draft: "We install it. We monitor it. We answer.",
  security: "Security systems & installation",
  answering: "Telephone answering & communications",
};

const specimens = document.querySelector("#specimens");
const template = document.querySelector("#specimen");
const index = document.querySelector("#face-index");
const headline = document.querySelector("#headline");
const treatment = document.querySelector("#treatment");

function addFace({ id, name }) {
  const specimen = template.content.firstElementChild.cloneNode(true);
  specimen.id = id;
  specimen.style.setProperty("--face", '"' + name + '"');
  specimen.querySelector(".face-name").textContent = name;
  specimen.querySelector(".display").textContent = headlines[headline.value];
  specimen.querySelector("button").addEventListener("click", () => {
    specimen.querySelector(".feedback").textContent = "Typeface sample only. No quote request was sent.";
  });
  specimens.append(specimen);

  const jump = document.createElement("a");
  jump.href = "#" + id;
  jump.textContent = name;
  index.append(jump);
}

for (const face of faces) addFace(face);

headline.addEventListener("change", () => {
  for (const display of specimens.querySelectorAll(".display")) {
    display.textContent = headlines[headline.value];
  }
});

function applyTreatment() {
  specimens.dataset.treatment = treatment.value;
}

treatment.addEventListener("change", applyTreatment);
applyTreatment();

if (new URLSearchParams(location.search).get("general-sans") === "1") {
  const localFace = new FontFace(alternative.name, 'url("fonts/local/general-sans.woff2")', {
    weight: "200 700",
  });
  localFace.load().then((loadedFace) => {
    document.fonts.add(loadedFace);
    addFace(alternative);
  }).catch(() => {
    const note = document.createElement("p");
    note.textContent = "General Sans is available as a separate download from Fontshare.";
    index.after(note);
  });
}
