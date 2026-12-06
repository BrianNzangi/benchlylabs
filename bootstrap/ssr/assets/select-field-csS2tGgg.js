import { t as Field } from "./field-9GRvH0k8.js";
import { i as SelectItem, n as SelectContent, o as SelectTrigger, s as SelectValue, t as Select } from "./select-CBFILR8-.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/components/ui/select-field.tsx
function SelectField({ id, label, name, options, value, defaultValue, onValueChange, placeholder, disabled, error, className, triggerClassName }) {
	return /* @__PURE__ */ jsx(Field, {
		label,
		htmlFor: id,
		error,
		className,
		children: /* @__PURE__ */ jsxs(Select, {
			name,
			value,
			defaultValue,
			onValueChange,
			disabled,
			children: [/* @__PURE__ */ jsx(SelectTrigger, {
				id,
				"aria-label": label,
				className: triggerClassName,
				children: /* @__PURE__ */ jsx(SelectValue, { placeholder })
			}), /* @__PURE__ */ jsx(SelectContent, { children: options.map((option) => /* @__PURE__ */ jsx(SelectItem, {
				value: option.value,
				children: option.label
			}, option.value)) })]
		})
	});
}
export { SelectField as t };
