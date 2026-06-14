export function FormField({
  label,
  required = false,
  full = false,
  error = '',
  sanitizer,
  inputClassName = '',
  ...inputProps
}) {

  const handleInput = (e) => {

    if (!sanitizer)
      return

    e.target.value =
      sanitizer(
        e.target.value
      )
  }

  return (

    <div
      className={
        `form-group ${
          full ? 'full' : ''
        }`
      }
    >

      <label>

        {label}

        {required && (

          <span
            className="required"
          >
            *
          </span>

        )}

      </label>

      <input
        {...inputProps}
        className={inputClassName}
        required={required}
        onInput={handleInput}
      />

      {error && (

        <small
          className="form-error"
          style={{
            marginTop: 4,
            display: 'block'
          }}
        >
          {error}
        </small>

      )}

    </div>

  )
}