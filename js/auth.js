
const availabilityDays = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday"
];

async function signInWithDiscord() {
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "discord",
    options: {
      redirectTo:
        "https://matchacuisines.github.io/Matcha-Website/pages/profile.html"
    }
  });

  if (error) {
    showMessage("Discord sign-in couldn't start. Please try again.");
    console.error("Discord sign-in error:", error);
  }
}

async function signOut() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    showMessage("We couldn't sign you out. Please try again.");
    console.error("Sign-out error:", error);
    return;
  }

  window.location.reload();
}

function showMessage(message) {
  const status = document.querySelector("#profile-status");
  if (status) status.textContent = message;
}

function showSaveMessage(message) {
  const status = document.querySelector("#profile-save-status");
  if (status) status.textContent = message;
}

function setAvailability(availability) {
  for (const day of availabilityDays) {
    const checkbox = document.querySelector(
      `input[name="availability-day"][value="${day}"]`
    );
    const start = document.getElementById(`${day}-start`);
    const end = document.getElementById(`${day}-end`);
    const saved = availability?.[day];

    checkbox.checked = Boolean(saved?.available);

    if (saved?.start) start.value = saved.start;
    if (saved?.end) end.value = saved.end;
  }
}

function readAvailability() {
  const result = {};

  for (const day of availabilityDays) {
    const checkbox = document.querySelector(
      `input[name="availability-day"][value="${day}"]`
    );
    const start = document.getElementById(`${day}-start`).value;
    const end = document.getElementById(`${day}-end`).value;

    if (checkbox.checked) {
      if (!start || !end || start >= end) {
        throw new Error(
          `Choose valid start and end times for ${day}.`
        );
      }

      result[day] = {
        available: true,
        start,
        end
      };
    } else {
      result[day] = { available: false };
    }
  }

  return result;
}

async function loadMyProfile() {
  const form = document.querySelector("#profile-form");
  const status = document.querySelector("#profile-status");

  if (!form || !status) return;

  const { data: { session }, error: sessionError } =
    await supabaseClient.auth.getSession();

  if (sessionError) {
    showMessage("We couldn't check your account. Please refresh.");
    console.error(sessionError);
    return;
  }

  if (!session) {
    showMessage("You're not signed in yet.");

    const note = document.querySelector("#profile-note");
    if (note) note.textContent = "Sign in to view and edit your profile.";

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Sign in with Discord";
    button.addEventListener("click", signInWithDiscord);
    status.appendChild(button);
    return;
  }

  const { error: setupError } = await supabaseClient.rpc(
    "ensure_my_profile"
  );

  if (setupError) {
    showMessage("We couldn't prepare your profile. Please try again later.");
    console.error("Profile setup error:", setupError);
    return;
  }

  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("roblox_username, timezone, weekly_availability")
    .eq("id", session.user.id)
    .single();

  if (error) {
    showMessage("We couldn't load your profile. Please refresh.");
    console.error("Profile loading error:", error);
    return;
  }

  showMessage("You're signed in with Discord. 🌷");

  document.querySelector("#roblox-username").value =
    profile.roblox_username || "";

  document.querySelector("#timezone").value =
    profile.timezone || "";

  setAvailability(profile.weekly_availability || {});

  form.hidden = false;
  form.addEventListener("submit", saveMyProfile);

  const note = document.querySelector("#profile-note");
  if (note) note.textContent = "Your details are saved to your account.";

  if (!document.querySelector("#sign-out")) {
    const button = document.createElement("button");
    button.id = "sign-out";
    button.type = "button";
    button.textContent = "Sign out";
    button.addEventListener("click", signOut);
    form.appendChild(button);
  }
}

async function saveMyProfile(event) {
  event.preventDefault();

  const saveButton = document.querySelector("#save-profile");
  const username = document.querySelector("#roblox-username").value.trim();
  const timezone = document.querySelector("#timezone").value;

  if (!username || username.length > 20 || !timezone) {
    showSaveMessage("Enter a Roblox username and choose your timezone.");
    return;
  }

  let availability;

  try {
    availability = readAvailability();
  } catch (error) {
    showSaveMessage(error.message);
    return;
  }

  saveButton.disabled = true;
  showSaveMessage("Saving your little profile... 🌱");

  const { data: { session }, error: sessionError } =
    await supabaseClient.auth.getSession();

  if (sessionError || !session) {
    showSaveMessage("Please sign in again before saving.");
    saveButton.disabled = false;
    return;
  }

  const { error } = await supabaseClient
    .from("profiles")
    .update({
      roblox_username: username,
      timezone,
      weekly_availability: availability
    })
    .eq("id", session.user.id);

  saveButton.disabled = false;

  if (error) {
    showSaveMessage("We couldn't save your changes. Please try again.");
    console.error("Profile save error:", error);
    return;
  }

  showSaveMessage("Your profile has been saved! 🌷");
}

document.addEventListener("DOMContentLoaded", loadMyProfile);
