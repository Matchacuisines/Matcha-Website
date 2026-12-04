const availabilityDays = [
  "monday", "tuesday", "wednesday", "thursday",
  "friday", "saturday", "sunday"
];

let currentProfile = null;

async function signInWithDiscord() {
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "discord",
    options: {
      redirectTo:
        "https://matchacuisines.github.io/Matcha-Website/pages/profile.html"
    }
  });

  if (error) showMessage("Discord sign-in couldn't start. Please try again.");
}

async function signOut() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    showMessage("We couldn't sign you out. Please try again.");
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

function setAvailability(availability = {}) {
  for (const day of availabilityDays) {
    const checkbox = document.querySelector(
      `input[name="availability-day"][value="${day}"]`
    );
    const start = document.getElementById(`${day}-start`);
    const end = document.getElementById(`${day}-end`);
    const saved = availability[day];

    if (!checkbox || !start || !end) continue;

    checkbox.checked = Boolean(saved?.available);
    start.value = saved?.start || "09:00";
    end.value = saved?.end || "17:00";
  }
}

function readAvailability() {
  const result = {};

  for (const day of availabilityDays) {
    const checkbox = document.querySelector(
      `input[name="availability-day"][value="${day}"]`
    );
    const start = document.getElementById(`${day}-start`);
    const end = document.getElementById(`${day}-end`);

    if (!checkbox || !start || !end) continue;

    if (checkbox.checked) {
      if (!start.value || !end.value || start.value >= end.value) {
        throw new Error(`Choose valid start and end times for ${day}.`);
      }

      result[day] = {
        available: true,
        start: start.value,
        end: end.value
      };
    } else {
      result[day] = { available: false };
    }
  }

  return result;
}

function displayAvailability(availability = {}) {
  const container = document.querySelector("#profile-availability");
  if (!container) return;

  const selected = availabilityDays.filter(
    day => availability[day]?.available
  );

  if (!selected.length) {
    container.textContent = "Not added yet";
    return;
  }

  container.replaceChildren();

  for (const day of selected) {
    const item = document.createElement("p");
    const times = availability[day];

    item.textContent =
      `${day[0].toUpperCase() + day.slice(1)}: ` +
      `${times.start}–${times.end}`;

    container.appendChild(item);
  }
}

function showProfile() {
  if (!currentProfile) return;

  const form = document.querySelector("#profile-form");
  const view = document.querySelector("#profile-view");

  document.querySelector("#roblox-username").value =
    currentProfile.roblox_username || "";

  document.querySelector("#timezone").value =
    currentProfile.timezone || "";

  setAvailability(currentProfile.weekly_availability || {});

  document.querySelector("#profile-roblox").textContent =
    currentProfile.roblox_username || "Not added yet";

  document.querySelector("#profile-timezone").textContent =
    currentProfile.timezone || "Not selected";

  displayAvailability(currentProfile.weekly_availability || {});

  form.hidden = true;
  view.hidden = false;
  showSaveMessage("");
}

async function loadMyProfile() {
  const form = document.querySelector("#profile-form");
  const view = document.querySelector("#profile-view");

  if (!form || !view) return;

  const { data: { session }, error: sessionError } =
    await supabaseClient.auth.getSession();

  if (sessionError) {
    showMessage("We couldn't check your account. Please refresh.");
    return;
  }

  if (!session) {
    showMessage("You're not signed in yet.");

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Sign in with Discord";
    button.addEventListener("click", signInWithDiscord);

    document.querySelector("#profile-status").appendChild(button);
    return;
  }

  const { error: setupError } =
    await supabaseClient.rpc("ensure_my_profile");

  if (setupError) {
    showMessage("We couldn't prepare your profile. Please try again.");
    console.error(setupError);
    return;
  }

  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("discord_id, roblox_username, timezone, weekly_availability")
    .eq("id", session.user.id)
    .single();

  if (error) {
    showMessage("We couldn't load your profile. Please refresh.");
    console.error(error);
    return;
  }

  currentProfile = profile;

  
  const metadata = session.user.user_metadata || {};

  const discordName =
    metadata.global_name ||
    metadata.full_name ||
    metadata.name ||
    metadata.custom_claims?.global_name ||
    metadata.preferred_username ||
    "Connected Discord account";

  const avatarUrl = metadata.avatar_url || metadata.picture;

  document.querySelector("#profile-discord").textContent = discordName;
  document.querySelector("#profile-display-name").textContent = discordName;

  if (avatarUrl) {
    document.querySelector("#profile-avatar").src = avatarUrl;
  }

  document.querySelector("#profile-note").textContent =
    "Your little Matcha Cuisine corner 🌷";

  showMessage("Welcome back! 🌿");
  showProfile();

  document.querySelector("#edit-profile").addEventListener("click", () => {
    view.hidden = true;
    form.hidden = false;
    showSaveMessage("");
  });

  document.querySelector("#cancel-edit").addEventListener("click", showProfile);
  document.querySelector("#sign-out").addEventListener("click", signOut);
  form.addEventListener("submit", saveMyProfile);
}

async function saveMyProfile(event) {
  event.preventDefault();

  const saveButton = document.querySelector("#save-profile");
  const username = document.querySelector("#roblox-username").value.trim();
  const timezone = document.querySelector("#timezone").value;

  if (!username || username.length > 20 || !timezone) {
    showSaveMessage("Enter your Roblox username and choose your timezone.");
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

  try {
    const { data: { session }, error: sessionError } =
      await supabaseClient.auth.getSession();

    if (sessionError || !session) {
      showSaveMessage("Please sign in again before saving.");
      return;
    }

    const { data, error } = await supabaseClient
      .from("profiles")
      .update({
        roblox_username: username,
        timezone,
        weekly_availability: availability
      })
      .eq("id", session.user.id)
      .select("discord_id, roblox_username, timezone, weekly_availability")
      .single();

    if (error) throw error;

    currentProfile = data;
    showProfile();
    showSaveMessage("Your profile has been saved! 🌷");
  } catch (error) {
    console.error("Profile save error:", error);
    showSaveMessage("We couldn't save your changes. Please try again.");
  } finally {
    saveButton.disabled = false;
  }
}

document.addEventListener("DOMContentLoaded", loadMyProfile);
