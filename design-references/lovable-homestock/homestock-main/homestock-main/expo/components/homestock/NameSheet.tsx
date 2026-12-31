import { useState } from "react";

import { checkName } from "@/features/homestock/domain/validation";

import { Button } from "./Button";
import { TextField } from "./Field";
import { Sheet } from "./Sheet";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  label: string;
  placeholder: string;
  action: string;
  emptyMessage: string;
  initial?: string;
  taken?: string[];
  takenMessage?: string;
  hint?: string;
  /** Resolves true when it was saved. */
  onSave: (name: string) => Promise<boolean>;
};

/** One short form for everything that only needs a name: lists, categories, the household, the person. */
export function NameSheet(props: Props) {
  // The form mounts with the sheet, so it always starts from the current name.
  return (
    <Sheet open={props.open} onClose={props.onClose} title={props.title}>
      <NameForm {...props} />
    </Sheet>
  );
}

function NameForm({ onClose, label, placeholder, action, emptyMessage, initial = "", taken, takenMessage, hint, onSave }: Props) {
  const [name, setName] = useState(initial);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const problem = checkName(name, { empty: emptyMessage, taken, takenMessage });
  const save = async () => {
    setTouched(true);
    if (problem || busy) return;
    setBusy(true);
    const saved = await onSave(name.trim());
    setBusy(false);
    if (saved) onClose();
  };
  return (
    <>
      <TextField
        label={label}
        placeholder={placeholder}
        value={name}
        onChangeText={(text) => {
          setName(text);
          setTouched(true);
        }}
        error={touched ? problem : null}
        hint={hint}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={save}
      />
      <Button busy={busy} onPress={save}>
        {action}
      </Button>
    </>
  );
}
