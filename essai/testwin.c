// petite fenêtre d'essai : testwin.exe "Titre" x y l h [max]
#include <windows.h>
#include <stdio.h>
static LRESULT CALLBACK P(HWND h, UINT m, WPARAM w, LPARAM l) { if (m == WM_DESTROY) { PostQuitMessage(0); return 0; } return DefWindowProcW(h, m, w, l); }
int WINAPI WinMain(HINSTANCE i, HINSTANCE p, LPSTR c, int s) {
  int n; LPWSTR *a = CommandLineToArgvW(GetCommandLineW(), &n); int x = n > 2 ? _wtoi(a[2]) : 50, y = n > 3 ? _wtoi(a[3]) : 50, w = n > 4 ? _wtoi(a[4]) : 800, t = n > 5 ? _wtoi(a[5]) : 600;
  WNDCLASSW k = {0}; k.lpfnWndProc = P; k.hInstance = i; k.lpszClassName = L"Chrome_WidgetWin_1"; k.hbrBackground = (HBRUSH)(COLOR_WINDOW + 1); k.hCursor = LoadCursor(0, IDC_ARROW); RegisterClassW(&k);
  HWND h = CreateWindowW(k.lpszClassName, n > 1 ? a[1] : L"Essai", WS_OVERLAPPEDWINDOW, x, y, w, t, 0, 0, i, 0); ShowWindow(h, n > 6 ? SW_MAXIMIZE : SW_SHOW); SetForegroundWindow(h);
  MSG m; while (GetMessageW(&m, 0, 0, 0) > 0) { TranslateMessage(&m); DispatchMessageW(&m); } return 0; }
