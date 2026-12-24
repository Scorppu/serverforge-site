type DesktopOs = "Windows" | "macOS" | "Linux";

const OS_ICON: Record<DesktopOs, string> = {
  Windows: "/os/windows.svg",
  macOS: "/os/macos.svg",
  Linux: "/os/linux.svg",
};

function detectDesktopOs(): DesktopOs | null {
  const uaData = (
    navigator as Navigator & { userAgentData?: { platform?: string } }
  ).userAgentData;
  const platform = (uaData?.platform || navigator.platform || "").toLowerCase();
  const ua = navigator.userAgent.toLowerCase();
  const haystack = `${platform} ${ua}`;

  if (/android|iphone|ipad|ipod/.test(haystack)) return null;
  if (platform.includes("win") || haystack.includes("windows")) return "Windows";
  if (
    platform.includes("mac") ||
    haystack.includes("mac os") ||
    haystack.includes("macintosh")
  ) {
    return "macOS";
  }
  if (
    platform.includes("linux") ||
    haystack.includes("linux") ||
    haystack.includes("x11")
  ) {
    return "Linux";
  }
  return null;
}

export function bindDownloadButtons(): void {
  const os = detectDesktopOs();
  document.querySelectorAll<HTMLButtonElement>("[data-download-button]").forEach((button) => {
    const label = document.createElement("span");
    label.textContent = os ? `Download for ${os}` : "Download";
    button.replaceChildren(label);

    if (!os) return;

    const icon = document.createElement("img");
    icon.className = "os-icon";
    icon.src = OS_ICON[os];
    icon.alt = "";
    icon.width = 16;
    icon.height = 16;
    button.append(icon);
  });
}
