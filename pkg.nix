{pkgs}: let
  pkgJson = builtins.fromJSON (builtins.readFile ./package.json);
  pname = pkgJson.name;
  version = pkgJson.version;
in
  pkgs.stdenv.mkDerivation (finalAttrs: {
    inherit pname version;

    src = ./.;

    nativeBuildInputs = with pkgs; [
      nodejs
      pnpmConfigHook
      pnpm
    ];

    pnpmDeps = pkgs.fetchPnpmDeps {
      inherit (finalAttrs) pname version src;
      fetcherVersion = 3;
      hash = "sha256-W36l1q8205s9s2cAbXzHh8RPx+TeVXeghnN5qgQ5+/Y=";
    };

    buildPhase = ''
      runHook preBuild

      pnpm build

      runHook postBuild
    '';

    installPhase = ''
      mkdir -p $out
      cp -r dist $out/dist/
    '';
  })
