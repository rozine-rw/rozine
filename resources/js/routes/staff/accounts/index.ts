import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffAccountFreezeController::freeze
* @see app/Http/Controllers/StaffAccountFreezeController.php:33
* @route '/admin/accounts/{party}/freeze'
*/
export const freeze = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: freeze.url(args, options),
    method: 'post',
})

freeze.definition = {
    methods: ["post"],
    url: '/admin/accounts/{party}/freeze',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffAccountFreezeController::freeze
* @see app/Http/Controllers/StaffAccountFreezeController.php:33
* @route '/admin/accounts/{party}/freeze'
*/
freeze.url = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { party: args }
    }

    if (Array.isArray(args)) {
        args = {
            party: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        party: args.party,
    }

    return freeze.definition.url
            .replace('{party}', parsedArgs.party.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffAccountFreezeController::freeze
* @see app/Http/Controllers/StaffAccountFreezeController.php:33
* @route '/admin/accounts/{party}/freeze'
*/
freeze.post = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: freeze.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffAccountFreezeController::freeze
* @see app/Http/Controllers/StaffAccountFreezeController.php:33
* @route '/admin/accounts/{party}/freeze'
*/
const freezeForm = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: freeze.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffAccountFreezeController::freeze
* @see app/Http/Controllers/StaffAccountFreezeController.php:33
* @route '/admin/accounts/{party}/freeze'
*/
freezeForm.post = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: freeze.url(args, options),
    method: 'post',
})

freeze.form = freezeForm

/**
* @see \App\Http\Controllers\StaffAccountFreezeController::release
* @see app/Http/Controllers/StaffAccountFreezeController.php:39
* @route '/admin/accounts/{party}/release'
*/
export const release = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: release.url(args, options),
    method: 'post',
})

release.definition = {
    methods: ["post"],
    url: '/admin/accounts/{party}/release',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffAccountFreezeController::release
* @see app/Http/Controllers/StaffAccountFreezeController.php:39
* @route '/admin/accounts/{party}/release'
*/
release.url = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { party: args }
    }

    if (Array.isArray(args)) {
        args = {
            party: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        party: args.party,
    }

    return release.definition.url
            .replace('{party}', parsedArgs.party.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffAccountFreezeController::release
* @see app/Http/Controllers/StaffAccountFreezeController.php:39
* @route '/admin/accounts/{party}/release'
*/
release.post = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: release.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffAccountFreezeController::release
* @see app/Http/Controllers/StaffAccountFreezeController.php:39
* @route '/admin/accounts/{party}/release'
*/
const releaseForm = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: release.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffAccountFreezeController::release
* @see app/Http/Controllers/StaffAccountFreezeController.php:39
* @route '/admin/accounts/{party}/release'
*/
releaseForm.post = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: release.url(args, options),
    method: 'post',
})

release.form = releaseForm

const accounts = {
    freeze: Object.assign(freeze, freeze),
    release: Object.assign(release, release),
}

export default accounts