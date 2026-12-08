import hljs from 'highlight.js/lib/core';
import rust from 'highlight.js/lib/languages/rust';

import type { MessageKey } from './locales/en';

hljs.registerLanguage('rust', rust);

interface Example {
  titleKey: MessageKey;
  icon: string;
  descriptionKey: MessageKey;
  command: string;
  file: string;
  source: string;
}

const samples: Example[] = [
  {
    titleKey: 'exampleTyped',
    icon: 'file',
    descriptionKey: 'exampleTypedBody',
    command: 'cargo add rcman --features derive\ncargo add serde --features derive',
    file: 'derive_usage.rs',
    source: `use rcman::{DeriveSettingsSchema, SettingsManager};
use serde::{Deserialize, Serialize};

#[derive(Default, Serialize, Deserialize, DeriveSettingsSchema)]
struct Settings {
    ui: Ui,
}

#[derive(Default, Serialize, Deserialize, DeriveSettingsSchema)]
#[schema(category = "ui")]
struct Ui {
    #[setting(label = "Theme")]
    theme: String,
}

fn main() -> rcman::Result<()> {
    let manager = SettingsManager::builder("my-app", "1.0.0")
        .with_schema::<Settings>()
        .build()?;

    manager.update(|settings| settings.ui.theme = "dark".into())?;
    Ok(())
}`,
  },
  {
    titleKey: 'exampleProfiles',
    icon: 'layers',
    descriptionKey: 'exampleProfilesBody',
    command: 'cargo add rcman --features profiles',
    file: 'profiles_usage.rs',
    source: `use rcman::{SettingsManager, SubSettingsConfig};

fn main() -> rcman::Result<()> {
    let manager = SettingsManager::builder("my-app", "1.0.0")
        .with_sub_settings(
            SubSettingsConfig::new("workspaces").with_profiles(),
        )
        .build()?;

    let workspaces = manager.sub_settings("workspaces")?;
    let profiles = workspaces.profiles()?;

    if !profiles.list()?.iter().any(|name| name == "work") {
        profiles.create("work")?;
    }
    workspaces.switch_profile("work")?;

    workspaces.set("inbox", &vec!["unread", "assigned"])?;
    Ok(())
}`,
  },
  {
    titleKey: 'backupsTitle',
    icon: 'archive',
    descriptionKey: 'exampleBackupBody',
    command: 'cargo add rcman',
    file: 'backup_restore.rs',
    source: `use rcman::{
    BackupOptions, RestoreOptions, SettingsManager, SubSettingsConfig,
};

fn main() -> rcman::Result<()> {
    let manager = SettingsManager::builder("my-app", "1.0.0")
        .with_sub_settings(SubSettingsConfig::new("projects"))
        .build()?;

    let projects = manager.sub_settings("projects")?;
    projects.set("inbox", &vec!["assigned"])?;
    let archive = manager.backup().create(
        &BackupOptions::new().output_dir("./backups"),
    )?;

    projects.set("inbox", &vec!["draft"])?;
    manager.backup().restore(
        &RestoreOptions::from_path(&archive)
            .overwrite(true)
            .verify_checksum(true),
    )?;

    let labels: Vec<String> = projects.get("inbox")?;
    assert_eq!(labels, ["assigned"]);
    Ok(())
}`,
  },
];

export const examples = samples.map((example) => ({
  ...example,
  commandLines: example.command.split('\n'),
  lines: hljs.highlight(example.source, { language: 'rust' }).value.split('\n'),
}));
