import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\InvestorProfileController::link
* @see app/Http/Controllers/InvestorProfileController.php:74
* @route '/investor/profile/linked-accounts'
*/
export const link = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: link.url(options),
    method: 'post',
})

link.definition = {
    methods: ["post"],
    url: '/investor/profile/linked-accounts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorProfileController::link
* @see app/Http/Controllers/InvestorProfileController.php:74
* @route '/investor/profile/linked-accounts'
*/
link.url = (options?: RouteQueryOptions) => {
    return link.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorProfileController::link
* @see app/Http/Controllers/InvestorProfileController.php:74
* @route '/investor/profile/linked-accounts'
*/
link.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: link.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorProfileController::link
* @see app/Http/Controllers/InvestorProfileController.php:74
* @route '/investor/profile/linked-accounts'
*/
const linkForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: link.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorProfileController::link
* @see app/Http/Controllers/InvestorProfileController.php:74
* @route '/investor/profile/linked-accounts'
*/
linkForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: link.url(options),
    method: 'post',
})

link.form = linkForm

/**
* @see \App\Http\Controllers\InvestorProfileController::unlink
* @see app/Http/Controllers/InvestorProfileController.php:80
* @route '/investor/profile/linked-accounts/{method}/unlink'
*/
export const unlink = (args: { method: string | number } | [method: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: unlink.url(args, options),
    method: 'post',
})

unlink.definition = {
    methods: ["post"],
    url: '/investor/profile/linked-accounts/{method}/unlink',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorProfileController::unlink
* @see app/Http/Controllers/InvestorProfileController.php:80
* @route '/investor/profile/linked-accounts/{method}/unlink'
*/
unlink.url = (args: { method: string | number } | [method: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { method: args }
    }

    if (Array.isArray(args)) {
        args = {
            method: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        method: args.method,
    }

    return unlink.definition.url
            .replace('{method}', parsedArgs.method.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorProfileController::unlink
* @see app/Http/Controllers/InvestorProfileController.php:80
* @route '/investor/profile/linked-accounts/{method}/unlink'
*/
unlink.post = (args: { method: string | number } | [method: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: unlink.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorProfileController::unlink
* @see app/Http/Controllers/InvestorProfileController.php:80
* @route '/investor/profile/linked-accounts/{method}/unlink'
*/
const unlinkForm = (args: { method: string | number } | [method: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: unlink.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorProfileController::unlink
* @see app/Http/Controllers/InvestorProfileController.php:80
* @route '/investor/profile/linked-accounts/{method}/unlink'
*/
unlinkForm.post = (args: { method: string | number } | [method: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: unlink.url(args, options),
    method: 'post',
})

unlink.form = unlinkForm

/**
* @see \App\Http\Controllers\InvestorProfileController::automation
* @see app/Http/Controllers/InvestorProfileController.php:62
* @route '/investor/profile/automatic-investing'
*/
export const automation = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: automation.url(options),
    method: 'post',
})

automation.definition = {
    methods: ["post"],
    url: '/investor/profile/automatic-investing',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorProfileController::automation
* @see app/Http/Controllers/InvestorProfileController.php:62
* @route '/investor/profile/automatic-investing'
*/
automation.url = (options?: RouteQueryOptions) => {
    return automation.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorProfileController::automation
* @see app/Http/Controllers/InvestorProfileController.php:62
* @route '/investor/profile/automatic-investing'
*/
automation.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: automation.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorProfileController::automation
* @see app/Http/Controllers/InvestorProfileController.php:62
* @route '/investor/profile/automatic-investing'
*/
const automationForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: automation.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorProfileController::automation
* @see app/Http/Controllers/InvestorProfileController.php:62
* @route '/investor/profile/automatic-investing'
*/
automationForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: automation.url(options),
    method: 'post',
})

automation.form = automationForm

/**
* @see \App\Http\Controllers\InvestorProfileController::standby_cancel
* @see app/Http/Controllers/InvestorProfileController.php:111
* @route '/investor/profile/automatic-investing/standby/{standby}/cancel'
*/
export const standby_cancel = (args: { standby: string | number } | [standby: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: standby_cancel.url(args, options),
    method: 'post',
})

standby_cancel.definition = {
    methods: ["post"],
    url: '/investor/profile/automatic-investing/standby/{standby}/cancel',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorProfileController::standby_cancel
* @see app/Http/Controllers/InvestorProfileController.php:111
* @route '/investor/profile/automatic-investing/standby/{standby}/cancel'
*/
standby_cancel.url = (args: { standby: string | number } | [standby: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { standby: args }
    }

    if (Array.isArray(args)) {
        args = {
            standby: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        standby: args.standby,
    }

    return standby_cancel.definition.url
            .replace('{standby}', parsedArgs.standby.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorProfileController::standby_cancel
* @see app/Http/Controllers/InvestorProfileController.php:111
* @route '/investor/profile/automatic-investing/standby/{standby}/cancel'
*/
standby_cancel.post = (args: { standby: string | number } | [standby: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: standby_cancel.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorProfileController::standby_cancel
* @see app/Http/Controllers/InvestorProfileController.php:111
* @route '/investor/profile/automatic-investing/standby/{standby}/cancel'
*/
const standby_cancelForm = (args: { standby: string | number } | [standby: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: standby_cancel.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorProfileController::standby_cancel
* @see app/Http/Controllers/InvestorProfileController.php:111
* @route '/investor/profile/automatic-investing/standby/{standby}/cancel'
*/
standby_cancelForm.post = (args: { standby: string | number } | [standby: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: standby_cancel.url(args, options),
    method: 'post',
})

standby_cancel.form = standby_cancelForm

const profile = {
    link: Object.assign(link, link),
    unlink: Object.assign(unlink, unlink),
    automation: Object.assign(automation, automation),
    standby_cancel: Object.assign(standby_cancel, standby_cancel),
}

export default profile