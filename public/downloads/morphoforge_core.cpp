// Compile: g++ -std=c++20 -O3 -fopenmp -march=native morphoforge_core.cpp -o morphoforge_core
#include <algorithm>
#include <cmath>
#include <cstddef>
#include <iostream>
#include <vector>

struct alignas(64) ParticleSoA {
  std::vector<float> x, y, z, vx, vy, vz, mass, stress;
  explicit ParticleSoA(std::size_t n) : x(n), y(n), z(n), vx(n), vy(n), vz(n), mass(n, 1.0f), stress(n) {}
};

struct alignas(64) NcaGrid {
  static constexpr int N = 32;
  static constexpr std::size_t VOL = N * N * N;
  std::vector<float> a, b;
  NcaGrid() : a(VOL, 0.0f), b(VOL, 0.0f) {}
  static constexpr std::size_t idx(int x, int y, int z) {
    x = std::clamp(x, 0, N - 1); y = std::clamp(y, 0, N - 1); z = std::clamp(z, 0, N - 1);
    return static_cast<std::size_t>((z * N + y) * N + x);
  }
  void step(float k0, float k1) {
    #pragma omp parallel for collapse(2) schedule(static)
    for (int z = 0; z < N; ++z) {
      for (int y = 0; y < N; ++y) {
        for (int x = 0; x < N; ++x) {
          const float c = a[idx(x, y, z)];
          const float lap = a[idx(x+1,y,z)] + a[idx(x-1,y,z)] + a[idx(x,y+1,z)] + a[idx(x,y-1,z)] + a[idx(x,y,z+1)] + a[idx(x,y,z-1)] - 6.0f * c;
          const float g = std::tanh(c * k0 + lap * k1);
          b[idx(x, y, z)] = std::clamp(c + 0.12f * g, 0.0f, 1.0f);
        }
      }
    }
    std::swap(a, b);
  }
};

int main() {
  NcaGrid grid;
  grid.a[NcaGrid::idx(16, 16, 16)] = 1.0f;
  for (int i = 0; i < 64; ++i) grid.step(0.65f, 0.28f);
  std::cout << "MorphoForge C++20 center density: " << grid.a[NcaGrid::idx(16, 16, 16)] << "\n";
  return 0;
}
