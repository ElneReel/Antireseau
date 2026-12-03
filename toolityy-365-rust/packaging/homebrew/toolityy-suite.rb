cask "toolityy-suite" do
  version "1.0.7"
  sha256 :no_check

  url "https://toolityy.com/downloads/Toolityy-Suite-macOS.dmg"
  name "Toolityy Suite"
  desc "Free offline Office Suite, PDF Editor, Mail, Photo Studio, Video & Hi-Fi Music Player"
  homepage "https://toolityy.com/suite"

  app "Toolityy Suite.app"

  zap trash: [
    "~/Library/Application Support/Toolityy Suite",
    "~/Library/Caches/com.toolityy.suite",
    "~/Library/Preferences/com.toolityy.suite.plist",
  ]
end
