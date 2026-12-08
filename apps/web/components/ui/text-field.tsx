import { CircleAlert } from 'lucide-react';
import { type ComponentPropsWithRef, useId } from 'react';

type TextFieldProps = Omit<ComponentPropsWithRef<'input'>, 'aria-invalid' | 'aria-describedby'> & {
  /** Libellé visible, relié au champ ; jamais remplacé par un placeholder. */
  label: string;
  /** Aide facultative affichée sous le libellé, reliée par `aria-describedby`. */
  help?: string;
  /**
   * Message d'erreur : dit comment corriger (« utilise une virgule pour les décimales. Essaie 14,62. »),
   * pas seulement ce qui ne va pas. Le préfixe « Erreur : » est ajouté par le composant.
   */
  error?: string;
};

/**
 * « ChampTexte » de la charte (docs/charte/composants.md) : libellé relié par `for`/`id`,
 * erreur reliée au champ (`aria-describedby` + `aria-invalid`), jamais signalée par la seule couleur.
 */
export function TextField({ label, help, error, id, className, ...props }: TextFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const helpId = `${fieldId}-help`;
  const errorId = `${fieldId}-error`;
  const describedBy = [help && helpId, error && errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={['is-field', className].filter(Boolean).join(' ')}>
      <label className="is-field__label" htmlFor={fieldId}>
        {label}
      </label>
      {help ? (
        <p className="is-field__help" id={helpId}>
          {help}
        </p>
      ) : null}
      <input
        id={fieldId}
        className="is-field__input"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      />
      {error ? (
        <p className="is-error" id={errorId}>
          <CircleAlert aria-hidden size={16} />
          <span>Erreur&nbsp;: {error}</span>
        </p>
      ) : null}
    </div>
  );
}
