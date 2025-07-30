import React from "react";

const InputField = ({
  label,
  type,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  icon: Icon,
  rightIcon: RightIcon,
  onRightIconClick,
}) => {
  return (
    <div className="form-group">
      <label htmlFor={name}>{label}</label>
      <div className="input-wrapper">
        {Icon && <Icon className="input-icon" />}
        <input
          type={type}
          id={name}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          className="form-input"
        />
        {RightIcon && (
          <button
            type="button"
            className="password-toggle"
            onClick={onRightIconClick}
          >
            <RightIcon />
          </button>
        )}
      </div>
    </div>
  );
};

export default InputField;
