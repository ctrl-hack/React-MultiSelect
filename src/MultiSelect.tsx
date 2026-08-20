import { useRef, useState } from "react";
import { default as ReactSelect, components, InputAction } from "react-select";

export type Option = {
  value: number | string;
  label: string;
};

type MultiSelectProps = {
  options: Option[];
  value?: Option[] | null;
  onChange: (selected: Option[]) => void;
  isSelectAll?: boolean;
  components?: Record<string, unknown>;
  [key: string]: any;
};

const getOptionKey = (option: Option) =>
  `${typeof option.value}:${String(option.value)}`;

const sameOptions = (first: Option[], second: Option[]) => {
  if (first.length !== second.length) return false;

  const secondKeys = new Set(second.map(getOptionKey));
  return first.every((option) => secondKeys.has(getOptionKey(option)));
};

const labelMatchesInput = (label: string, input: string) =>
  label.toLowerCase().includes(input.toLowerCase());

const MultiSelect = (props: MultiSelectProps) => {
  const [selectInput, setSelectInput] = useState<string>("");
  const isAllSelected = useRef<boolean>(false);
  const selectAllLabel = useRef<string>("Select all");
  const allOption = { value: "*", label: selectAllLabel.current };
  const selectedOptions = props.value ?? [];

  const filterOptions = (options: Option[], input: string) =>
    options?.filter(({ label }: Option) =>
      label.toLowerCase().includes(input.toLowerCase())
    );

  const filteredOptions = filterOptions(props.options, selectInput);
  const filteredSelectedOptions = filterOptions(selectedOptions, selectInput);

  const Option = (optionProps: any) => (
    <components.Option {...optionProps}>
      {optionProps.value === "*" &&
      !isAllSelected.current &&
      filteredSelectedOptions?.length > 0 ? (
        <input
          key={optionProps.value}
          type="checkbox"
          ref={(input) => {
            if (input) input.indeterminate = true;
          }}
        />
      ) : (
        <input
          key={optionProps.value}
          type="checkbox"
          checked={optionProps.isSelected || isAllSelected.current}
          onChange={() => {}}
        />
      )}
      <label style={{ marginLeft: "5px" }}>{optionProps.label}</label>
    </components.Option>
  );

  const Input = (inputProps: any) => (
    <>
      {selectInput.length === 0 ? (
        <components.Input
          autoFocus={inputProps.selectProps.menuIsOpen}
          {...inputProps}
        >
          {inputProps.children}
        </components.Input>
      ) : (
        <div style={{ border: "1px dotted gray" }}>
          <components.Input
            autoFocus={inputProps.selectProps.menuIsOpen}
            {...inputProps}
          >
            {inputProps.children}
          </components.Input>
        </div>
      )}
    </>
  );

  const customFilterOption = ({ value, label }: Option, input: string) =>
    (value !== "*" && label.toLowerCase().includes(input.toLowerCase())) ||
    (value === "*" && filteredOptions?.length > 0);

  const onInputChange = (
    inputValue: string,
    event: { action: InputAction }
  ) => {
    if (event.action === "input-change") setSelectInput(inputValue);
    else if (event.action === "menu-close" && selectInput !== "")
      setSelectInput("");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if ((e.key === " " || e.key === "Enter") && !selectInput)
      e.preventDefault();
  };

  const handleChange = (selected: ReadonlyArray<Option>) => {
    const selectedWithoutAll = selected.filter(
      (option) => option.value !== allOption.value
    );
    const visibleKeys = new Set(filteredOptions.map(getOptionKey));
    const currentKeys = new Set(selectedOptions.map(getOptionKey));

    if (
      selected.length > 0 &&
      !isAllSelected.current &&
      (selected[selected.length - 1].value === allOption.value ||
        sameOptions(filteredOptions, selectedWithoutAll))
    )
      return props.onChange(
        [
          ...selectedOptions,
          ...props.options.filter(
            (option) =>
              labelMatchesInput(option.label, selectInput) &&
              !currentKeys.has(getOptionKey(option))
          ),
        ]
      );
    else if (
      selected.length > 0 &&
      selected[selected.length - 1].value !== allOption.value &&
      !sameOptions(selectedWithoutAll, filteredOptions)
    )
      return props.onChange(selectedWithoutAll);
    else
      return props.onChange(
        selectedOptions.filter(
          (option) => !visibleKeys.has(getOptionKey(option))
        )
      );
  };

  const handleSelectChange = (selected: ReadonlyArray<Option>) =>
    handleChange(selected);

  const customStyles = {
    multiValueLabel: (def: any) => ({
      ...def,
      backgroundColor: "lightgray",
    }),
    multiValueRemove: (def: any) => ({
      ...def,
      backgroundColor: "lightgray",
    }),
    valueContainer: (base: any) => ({
      ...base,
      maxHeight: "65px",
      overflow: "auto",
    }),
    option: (styles: any, { isSelected, isFocused }: any) => {
      return {
        ...styles,
        backgroundColor:
          isSelected && !isFocused
            ? null
            : isFocused && !isSelected
            ? styles.backgroundColor
            : isFocused && isSelected
            ? "#DEEBFF"
            : null,
        color: isSelected ? null : null,
      };
    },
    menu: (def: any) => ({ ...def, zIndex: 9999 }),
  };

  if (props.isSelectAll && props.options.length !== 0) {
    isAllSelected.current =
      JSON.stringify(filteredSelectedOptions) ===
      JSON.stringify(filteredOptions);

    if (filteredSelectedOptions?.length > 0) {
      if (filteredSelectedOptions?.length === filteredOptions?.length)
        selectAllLabel.current = `All (${filteredOptions.length}) selected`;
      else
        selectAllLabel.current = `${filteredSelectedOptions?.length} / ${filteredOptions.length} selected`;
    } else selectAllLabel.current = "Select all";

    allOption.label = selectAllLabel.current;

    return (
      <ReactSelect
        {...props}
        inputValue={selectInput}
        onInputChange={onInputChange}
        onKeyDown={onKeyDown}
        options={[allOption, ...props.options]}
        onChange={handleSelectChange}
        components={{
          Option: Option,
          Input: Input,
          ...props.components,
        }}
        filterOption={customFilterOption}
        menuPlacement={props.menuPlacement ?? "auto"}
        styles={customStyles}
        isMulti
        closeMenuOnSelect={false}
        tabSelectsValue={false}
        backspaceRemovesValue={false}
        hideSelectedOptions={false}
        blurInputOnSelect={false}
      />
    );
  }

  return (
    <ReactSelect
      {...props}
      inputValue={selectInput}
      onInputChange={onInputChange}
      onChange={handleSelectChange}
      filterOption={customFilterOption}
      components={{
        Input: Input,
        ...props.components,
      }}
      isMulti
      menuPlacement={props.menuPlacement ?? "auto"}
      onKeyDown={onKeyDown}
      tabSelectsValue={false}
      hideSelectedOptions={true}
      backspaceRemovesValue={false}
      blurInputOnSelect={true}
    />
  );
};

export default MultiSelect;
