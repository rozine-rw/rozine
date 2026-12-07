import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffUserDirectoryController::index
* @see app/Http/Controllers/StaffUserDirectoryController.php:47
* @route '/admin/users'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/users',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffUserDirectoryController::index
* @see app/Http/Controllers/StaffUserDirectoryController.php:47
* @route '/admin/users'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffUserDirectoryController::index
* @see app/Http/Controllers/StaffUserDirectoryController.php:47
* @route '/admin/users'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffUserDirectoryController::index
* @see app/Http/Controllers/StaffUserDirectoryController.php:47
* @route '/admin/users'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffUserDirectoryController::index
* @see app/Http/Controllers/StaffUserDirectoryController.php:47
* @route '/admin/users'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffUserDirectoryController::index
* @see app/Http/Controllers/StaffUserDirectoryController.php:47
* @route '/admin/users'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffUserDirectoryController::index
* @see app/Http/Controllers/StaffUserDirectoryController.php:47
* @route '/admin/users'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::twoFactorReset
* @see app/Http/Controllers/StaffAccountRecoveryController.php:36
* @route '/admin/users/{user}/two-factor-reset'
*/
export const twoFactorReset = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: twoFactorReset.url(args, options),
    method: 'post',
})

twoFactorReset.definition = {
    methods: ["post"],
    url: '/admin/users/{user}/two-factor-reset',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::twoFactorReset
* @see app/Http/Controllers/StaffAccountRecoveryController.php:36
* @route '/admin/users/{user}/two-factor-reset'
*/
twoFactorReset.url = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return twoFactorReset.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::twoFactorReset
* @see app/Http/Controllers/StaffAccountRecoveryController.php:36
* @route '/admin/users/{user}/two-factor-reset'
*/
twoFactorReset.post = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: twoFactorReset.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::twoFactorReset
* @see app/Http/Controllers/StaffAccountRecoveryController.php:36
* @route '/admin/users/{user}/two-factor-reset'
*/
const twoFactorResetForm = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: twoFactorReset.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::twoFactorReset
* @see app/Http/Controllers/StaffAccountRecoveryController.php:36
* @route '/admin/users/{user}/two-factor-reset'
*/
twoFactorResetForm.post = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: twoFactorReset.url(args, options),
    method: 'post',
})

twoFactorReset.form = twoFactorResetForm

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::email
* @see app/Http/Controllers/StaffAccountRecoveryController.php:45
* @route '/admin/users/{user}/email'
*/
export const email = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: email.url(args, options),
    method: 'post',
})

email.definition = {
    methods: ["post"],
    url: '/admin/users/{user}/email',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::email
* @see app/Http/Controllers/StaffAccountRecoveryController.php:45
* @route '/admin/users/{user}/email'
*/
email.url = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return email.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::email
* @see app/Http/Controllers/StaffAccountRecoveryController.php:45
* @route '/admin/users/{user}/email'
*/
email.post = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: email.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::email
* @see app/Http/Controllers/StaffAccountRecoveryController.php:45
* @route '/admin/users/{user}/email'
*/
const emailForm = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: email.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffAccountRecoveryController::email
* @see app/Http/Controllers/StaffAccountRecoveryController.php:45
* @route '/admin/users/{user}/email'
*/
emailForm.post = (args: { user: string | number } | [user: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: email.url(args, options),
    method: 'post',
})

email.form = emailForm

const users = {
    index: Object.assign(index, index),
    twoFactorReset: Object.assign(twoFactorReset, twoFactorReset),
    email: Object.assign(email, email),
}

export default users