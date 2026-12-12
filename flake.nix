{
  description = "Home dash is a web app";

  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs?ref=nixos-unstable";
  };

  outputs = {nixpkgs, ...}: {
    packages.x86_64-linux.home-dash = import ./pkg.nix {pkgs = import nixpkgs {system = "x86_64-linux";};};
    packages.aarch64-darwin.home-dash = import ./pkg.nix {pkgs = import nixpkgs {system = "aarch64-darwin";};};
    # The same Node and pnpm that pkg.nix builds with.
    devShells.x86_64-linux.default = let pkgs = import nixpkgs {system = "x86_64-linux";}; in pkgs.mkShell {packages = [pkgs.nodejs pkgs.pnpm];};
    devShells.aarch64-darwin.default = let pkgs = import nixpkgs {system = "aarch64-darwin";}; in pkgs.mkShell {packages = [pkgs.nodejs pkgs.pnpm];};
  };
}
