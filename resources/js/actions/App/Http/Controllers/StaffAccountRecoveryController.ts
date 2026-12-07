import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::resetTwoFactor
* @see app/Http/Controllers/StaffAccountRecoveryController.php:36
* @route '/admin/users/{user}/two-factor-reset'
*/
export const resetTwoFactor = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resetTwoFactor.url(args, options),
    method: 'post',
})

resetTwoFactor.definition = {
    methods: ["post"],
    url: '/admin/users/{user}/two-factor-reset',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::resetTwoFactor
* @see app/Http/Controllers/StaffAccountRecoveryController.php:36
* @route '/admin/users/{user}/two-factor-reset'
*/
resetTwoFactor.url = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { user: args }
    }

    if (Array.isArray(args)) {
        args = {
            user: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        user: args.user,
    }

    return resetTwoFactor.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::resetTwoFactor
* @see app/Http/Controllers/StaffAccountRecoveryController.php:36
* @route '/admin/users/{user}/two-factor-reset'
*/
resetTwoFactor.post = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resetTwoFactor.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::resetTwoFactor
* @see app/Http/Controllers/StaffAccountRecoveryController.php:36
* @route '/admin/users/{user}/two-factor-reset'
*/
const resetTwoFactorForm = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resetTwoFactor.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::resetTwoFactor
* @see app/Http/Controllers/StaffAccountRecoveryController.php:36
* @route '/admin/users/{user}/two-factor-reset'
*/
resetTwoFactorForm.post = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resetTwoFactor.url(args, options),
    method: 'post',
})

resetTwoFactor.form = resetTwoFactorForm

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::changeEmail
* @see app/Http/Controllers/StaffAccountRecoveryController.php:45
* @route '/admin/users/{user}/email'
*/
export const changeEmail = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: changeEmail.url(args, options),
    method: 'post',
})

changeEmail.definition = {
    methods: ["post"],
    url: '/admin/users/{user}/email',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::changeEmail
* @see app/Http/Controllers/StaffAccountRecoveryController.php:45
* @route '/admin/users/{user}/email'
*/
changeEmail.url = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { user: args }
    }

    if (Array.isArray(args)) {
        args = {
            user: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        user: args.user,
    }

    return changeEmail.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::changeEmail
* @see app/Http/Controllers/StaffAccountRecoveryController.php:45
* @route '/admin/users/{user}/email'
*/
changeEmail.post = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: changeEmail.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::changeEmail
* @see app/Http/Controllers/StaffAccountRecoveryController.php:45
* @route '/admin/users/{user}/email'
*/
const changeEmailForm = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: changeEmail.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::changeEmail
* @see app/Http/Controllers/StaffAccountRecoveryController.php:45
* @route '/admin/users/{user}/email'
*/
changeEmailForm.post = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: changeEmail.url(args, options),
    method: 'post',
})

changeEmail.form = changeEmailForm

const StaffAccountRecoveryController = { resetTwoFactor, changeEmail }

export default StaffAccountRecoveryController