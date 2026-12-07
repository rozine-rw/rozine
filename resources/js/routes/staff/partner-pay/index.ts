import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffPartnerPayController::hold
* @see app/Http/Controllers/StaffPartnerPayController.php:33
* @route '/admin/finance/partner-pay/{party}/hold'
*/
export const hold = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: hold.url(args, options),
    method: 'post',
})

hold.definition = {
    methods: ["post"],
    url: '/admin/finance/partner-pay/{party}/hold',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffPartnerPayController::hold
* @see app/Http/Controllers/StaffPartnerPayController.php:33
* @route '/admin/finance/partner-pay/{party}/hold'
*/
hold.url = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return hold.definition.url
            .replace('{party}', parsedArgs.party.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffPartnerPayController::hold
* @see app/Http/Controllers/StaffPartnerPayController.php:33
* @route '/admin/finance/partner-pay/{party}/hold'
*/
hold.post = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: hold.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPartnerPayController::hold
* @see app/Http/Controllers/StaffPartnerPayController.php:33
* @route '/admin/finance/partner-pay/{party}/hold'
*/
const holdForm = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: hold.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPartnerPayController::hold
* @see app/Http/Controllers/StaffPartnerPayController.php:33
* @route '/admin/finance/partner-pay/{party}/hold'
*/
holdForm.post = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: hold.url(args, options),
    method: 'post',
})

hold.form = holdForm

/**
* @see \App\Http\Controllers\StaffPartnerPayController::release
* @see app/Http/Controllers/StaffPartnerPayController.php:39
* @route '/admin/finance/partner-pay/{party}/release'
*/
export const release = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: release.url(args, options),
    method: 'post',
})

release.definition = {
    methods: ["post"],
    url: '/admin/finance/partner-pay/{party}/release',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffPartnerPayController::release
* @see app/Http/Controllers/StaffPartnerPayController.php:39
* @route '/admin/finance/partner-pay/{party}/release'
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
* @see \App\Http\Controllers\StaffPartnerPayController::release
* @see app/Http/Controllers/StaffPartnerPayController.php:39
* @route '/admin/finance/partner-pay/{party}/release'
*/
release.post = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: release.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPartnerPayController::release
* @see app/Http/Controllers/StaffPartnerPayController.php:39
* @route '/admin/finance/partner-pay/{party}/release'
*/
const releaseForm = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: release.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPartnerPayController::release
* @see app/Http/Controllers/StaffPartnerPayController.php:39
* @route '/admin/finance/partner-pay/{party}/release'
*/
releaseForm.post = (args: { party: string | number } | [party: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: release.url(args, options),
    method: 'post',
})

release.form = releaseForm

const partnerPay = {
    hold: Object.assign(hold, hold),
    release: Object.assign(release, release),
}

export default partnerPay