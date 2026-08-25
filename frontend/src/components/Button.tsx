import { Link } from "react-router-dom"

type ButtonProps = {
    children: React.ReactNode
    color?: "primary" | "secondary" | "transparent"
    size?: "sm" | "md" | "lg"
    to?: string
    onClick?: () => void
}

function Button({
    children,
    color = "primary",
    size = "md",
    to,
    onClick,
}: ButtonProps) {

    const colorStyles = {
        primary: "bg-primary text-background hover:opacity-80",
        secondary: "bg-secondary text-background hover:opacity-80",
        transparent: "bg-transparent text-primary hover:bg-primary/10",
    }

    const sizeStyles = {
        sm: "px-3 py-1.5 text-sm",
        md: "px-5 py-2.5 text-base",
        lg: "px-7 py-3.5 text-lg",
    }

    const classes = `
    ${colorStyles[color]}
    ${sizeStyles[size]}
    rounded-lg
    font-display
    font-semibold
    transition
    cursor-pointer
  `

    if (to) {
        return (
            <Link to={to} className={classes}>
                {children}
            </Link>
        )
    }

    return (
        <button onClick={onClick} className={classes}>
            {children}
        </button>
    )
}

export default Button
