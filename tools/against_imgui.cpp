// The frames of tests/speed_test.nox that both can make, by Dear ImGui, the
// library most programs of this kind use in C and C++: for the table in
// README.md, "Speed". Each is described and laid out, up to the list of what
// to draw. Nothing is drawn: ImGui leaves that to the program.
//
//     sudo apt-get install libimgui-dev
//     c++ -O2 -I/usr/include/imgui tools/against_imgui.cpp -limgui -lstb -lfreetype -o /tmp/against_imgui && /tmp/against_imgui
#include "imgui.h"
#include <algorithm>
#include <chrono>
#include <cstdio>
#include <vector>

static const char *TEXT = "Text in a paragraph wraps to the width of its box, at spaces, as the window gets narrower or wider. A page of it is a hundred of these, each some two hundred characters long, one below the other.";

static void thousand_widgets() {
    for (int i = 0; i < 100; i++) {
        ImGui::PushID(i);
        for (int j = 0; j < 8; j++) {
            ImGui::Text("cell %d %d", i, j);
            ImGui::SameLine();
        }
        ImGui::Button("Open");
        ImGui::PopID();
    }
}

static int picked = -1;

static void million_rows() {
    ImGui::BeginChild("rows");
    ImGuiListClipper clipper;
    clipper.Begin(1000000);
    while (clipper.Step()) {
        for (int i = clipper.DisplayStart; i < clipper.DisplayEnd; i++) {
            char name[32];
            snprintf(name, sizeof name, "Row %d", i);
            if (ImGui::Selectable(name, picked == i)) picked = i;
        }
    }
    ImGui::EndChild();
}

static void text() {
    for (int i = 0; i < 100; i++) ImGui::TextWrapped("%s", TEXT);
}

static double now() {
    return std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now().time_since_epoch()).count();
}

// The median frame of a second, in microseconds.
static void time_of(const char *name, void (*describe)()) {
    std::vector<double> times;
    int vertices = 0;
    double end = now() + 1e6;
    while (now() < end) {
        double start = now();
        ImGui::NewFrame();
        ImGui::SetNextWindowPos(ImVec2(0, 0));
        ImGui::SetNextWindowSize(ImGui::GetIO().DisplaySize);
        ImGui::Begin(name, nullptr, ImGuiWindowFlags_NoDecoration);
        describe();
        ImGui::End();
        ImGui::Render();
        times.push_back(now() - start);
        vertices = ImGui::GetDrawData()->TotalVtxCount;
    }
    std::sort(times.begin(), times.end());
    printf("%-18s %8.1f us  (%zu frames, %d corners)\n", name, times[times.size() / 2], times.size(), vertices);
}

int main() {
    ImGui::CreateContext();
    ImGuiIO &io = ImGui::GetIO();
    io.DisplaySize = ImVec2(1920, 1080);
    io.DeltaTime = 1.0f / 60;
    io.IniFilename = nullptr;
    unsigned char *pixels;
    int w, h;
    io.Fonts->GetTexDataAsRGBA32(&pixels, &w, &h);
    time_of("thousand widgets", thousand_widgets);
    time_of("million rows", million_rows);
    time_of("wrapped text", text);
    ImGui::DestroyContext();
}
