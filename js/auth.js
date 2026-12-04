async function signInWithDiscord() {
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "discord",
    options: {
      redirectTo:
        "https://matchacuisines.github.io/Matcha-Website/pages/profile.html"
    }
  });

  if (error) {
    showProfileMessage("Discord sign-in couldn't start. Please try again.");
    console.error("Discord sign-in error:", error);
  }
}

async function signOut() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    showProfileMessage("We couldn't sign you out. Please try again.");
    console.error("Sign-out error:", error);
    return;
  }

  window.location.reload();
}

function showProfileMessage(message) {
  const status = document.querySelector("#profile-status");
  if (status) status.textContent = message;
}

async function loadMyProfile() {
  const status = document.querySelector("#profile-status");
  if (!status) return;

  const { data: { session }, error: sessionError } =
    await supabaseClient.auth.getSession();

  if (sessionError) {
    showProfileMessage("We couldn't check your sign-in. Please refresh.");
    return;
  }

  if (!session) {
    status.innerHTML = `
      You're not signed in yet.
      <button type="button" id="discord-sign-in">
        Sign in with Discord
      </button>
    `;

    document
      .querySelector("#discord-sign-in")
      ?.addEventListener("click", signInWithDiscord);

    return;
  }

  const { error: setupError } = await supabaseClient.rpc(
    "ensure_my_profile"
  );

  if (setupError) {
    showProfileMessage(
      "We couldn't prepare your profile. Please try again later."
    );
    console.error("Profile setup error:", setupError);
    return;
  }

  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("roblox_username, timezone, weekly_availability")
    .eq("id", session.user.id)
    .single();

  if (error) {
    showProfileMessage("We couldn't load your profile. Please refresh.");
    console.error("Profile loading error:", error);
    return;
  }

  status.textContent =
    `Roblox username: ${profile.roblox_username || "Not set"} · ` +
    `Timezone: ${profile.timezone || "Not set"}`;

  const note = document.querySelector("#profile-note");
  if (note) {
    note.textContent = "You're signed in with Discord. Profile editing is next!";
  }

  const section = document.querySelector("#profile-heading")?.parentElement;
  if (section && !document.querySelector("#sign-out")) {
    const button = document.createElement("button");
    button.id = "sign-out";
    button.type = "button";
    button.textContent = "Sign out";
    button.addEventListener("click", signOut);
    section.appendChild(button);
  }
}

document.addEventListener("DOMContentLoaded", loadMyProfile);
