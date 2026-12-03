import { Form } from 'react-bootstrap';

/**
 * A labelled filter input. Pass `options` for a dropdown, or `suggestions` for a text box
 * that suggests known values. Everything else goes to the input (type, placeholder...).
 */
const FilterField = ({ id, label, value, onChange, options, suggestions, allLabel = 'All', ...props }) => (
  <>
    <Form.Label className="fs-13 text-muted mb-1" htmlFor={id}>
      {label}
    </Form.Label>
    {options ? (
      <Form.Select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Form.Select>
    ) : (
      <>
        <Form.Control id={id} value={value} onChange={(e) => onChange(e.target.value)} list={suggestions ? `${id}-options` : undefined} {...props} />
        {suggestions && (
          <datalist id={`${id}-options`}>
            {suggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        )}
      </>
    )}
  </>
);

export default FilterField;