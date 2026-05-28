/**
 * Extract a plain object of `name -> value` pairs from a `<form>`. Wraps
 * `FormData` with type-aware coercions:
 *  - Multiple fields with the same name produce an array.
 *  - `input[type="checkbox"]` returns the `value` attribute when present,
 *    or `true` / `false` when no value is set.
 *  - `input[type="number"]` and `[data-type="integer"]` coerce to number.
 *  - `<select multiple>` returns an array even with a single selection.
 *
 * @safety Files are returned as `File` objects, unchanged. Apply server-
 * side validation to anything coming from a form; client-side coercion is
 * convenience, not security.
 */
export function getFormValues(form: HTMLFormElement): Record<string, FormValue> {
  const out: Record<string, FormValue> = {};
  const groups = new Map<string, FormValue[]>();

  for (const element of form.elements as unknown as HTMLElement[]) {
    if (!isNamedFormElement(element)) {
      continue;
    }

    const name = element.name;
    if (!name) {
      continue;
    }

    const value = readValue(element);
    if (value === undefined) {
      continue;
    }

    if (groups.has(name)) {
      groups.get(name)!.push(value);
    } else if (name in out) {
      groups.set(name, [out[name]!, value]);
      delete out[name];
    } else {
      out[name] = value;
    }
  }

  for (const [name, values] of groups) {
    out[name] = values;
  }

  return out;
}

export type FormValue = string | number | boolean | File | FormValue[];

function isNamedFormElement(
  element: HTMLElement,
): element is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  );
}

function readValue(
  element: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
): FormValue | undefined {
  if (element instanceof HTMLInputElement) {
    switch (element.type) {
      case 'checkbox':
        if (!element.checked) {
          return undefined;
        }

        return element.hasAttribute('value') ? element.value : true;
      case 'radio':
        return element.checked ? element.value : undefined;
      case 'number':
      case 'range': {
        if (element.value === '') {
          return undefined;
        }

        const n = element.valueAsNumber;

        return Number.isFinite(n) ? n : undefined;
      }

      case 'file': {
        const files = element.files;
        if (!files || files.length === 0) {
          return undefined;
        }

        if (element.multiple) {
          return [...files];
        }

        return files[0]!;
      }

      default: {
        if (element.dataset.type === 'integer') {
          const n = Number.parseInt(element.value, 10);

          return Number.isFinite(n) ? n : undefined;
        }

        return element.value;
      }
    }
  }

  if (element instanceof HTMLSelectElement) {
    if (element.multiple) {
      const selected = [...element.selectedOptions].map((o) => o.value);

      return selected;
    }

    return element.value;
  }

  return element.value;
}
