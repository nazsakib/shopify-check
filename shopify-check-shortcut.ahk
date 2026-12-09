; ============================================================================
; Shopify Check — keyboard shortcut (Windows)
; No typing, no bookmark bar. Press Ctrl+Alt+S on any merchant store.
;
; Setup (once):
;   1. Install AutoHotkey v2 from https://www.autohotkey.com/ (free)
;   2. Double-click this file to run it. It stays in your system tray.
;      To run it on every Windows start, put a copy in:
;      shell:startup  (type that in the Run box: Win+R)
;   3. Make sure the "Shopify Check" bookmark is installed first
;      (see README.md — drag-to-install.html).
;
; Use:
;   On any Shopify store, press Ctrl+Alt+S
;   It focuses the address bar, types "Shopify Check",
;   picks the bookmark suggestion, and runs it.
;   Wait 5 seconds for the panel.
;
; Change the shortcut:
;   ^ = Ctrl,  ! = Alt,  + = Shift,  # = Win
;   ^!s  = Ctrl+Alt+S   (default)
;   ^+s  = Ctrl+Shift+S
;   #s   = Win+S
;   Edit the line below and double-click the file again.
; ============================================================================
#Requires AutoHotkey v2.0
#SingleInstance Force

^!s:: {
    Send "^l"
    Sleep 350
    Send "Shopify Check"
    Sleep 450
    Send "{Down}"
    Sleep 120
    Send "{Enter}"
}
