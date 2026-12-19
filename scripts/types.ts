export interface ComponentEntry {
  name: string;
  dir: string;
  files: string[];
  testFiles: string[];
  baseDependencies: string[];
  registryDependencies: string[];
  dependencies: string[];
  exports: string[];
}

export interface RegistryManifest {
  $schema: string;
  name: string;
  version: string;
  baseFiles: string[];
  components: Record<string, ComponentEntry>;
}

export interface FactoryConfig {
  componentsDir: string;
  baseDir?: string;
}

export interface ProjectInfo {
  hasSrc: boolean;
  hasApp: boolean;
  hasExpo: boolean;
  hasReactNative: boolean;
  hasPackageJson: boolean;
}

export interface InitOptions {
  yes?: boolean;
  output?: string;
  componentsDir?: string;
  force?: boolean;
  install?: boolean;
  json?: boolean;
}

export interface AddOptions {
  all?: boolean;
  output?: string;
  install?: boolean;
  force?: boolean;
  tests?: boolean;
  json?: boolean;
}

export interface ListOptions {
  installed?: boolean;
  json?: boolean;
}

export interface InfoOptions {
  json?: boolean;
}

export interface DoctorOptions {
  json?: boolean;
}
