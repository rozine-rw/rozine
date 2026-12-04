import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::index
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:100
* @route '/api/v1/staff/businesses'
*/
const indexdb3a888129fba9a701bb6313c25269b6 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexdb3a888129fba9a701bb6313c25269b6.url(options),
    method: 'get',
})

indexdb3a888129fba9a701bb6313c25269b6.definition = {
    methods: ["get","head"],
    url: '/api/v1/staff/businesses',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::index
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:100
* @route '/api/v1/staff/businesses'
*/
indexdb3a888129fba9a701bb6313c25269b6.url = (options?: RouteQueryOptions) => {
    return indexdb3a888129fba9a701bb6313c25269b6.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::index
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:100
* @route '/api/v1/staff/businesses'
*/
indexdb3a888129fba9a701bb6313c25269b6.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: indexdb3a888129fba9a701bb6313c25269b6.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::index
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:100
* @route '/api/v1/staff/businesses'
*/
indexdb3a888129fba9a701bb6313c25269b6.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: indexdb3a888129fba9a701bb6313c25269b6.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::index
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:100
* @route '/api/v1/staff/businesses'
*/
const indexdb3a888129fba9a701bb6313c25269b6Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: indexdb3a888129fba9a701bb6313c25269b6.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::index
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:100
* @route '/api/v1/staff/businesses'
*/
indexdb3a888129fba9a701bb6313c25269b6Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: indexdb3a888129fba9a701bb6313c25269b6.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::index
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:100
* @route '/api/v1/staff/businesses'
*/
indexdb3a888129fba9a701bb6313c25269b6Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: indexdb3a888129fba9a701bb6313c25269b6.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

indexdb3a888129fba9a701bb6313c25269b6.form = indexdb3a888129fba9a701bb6313c25269b6Form
/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::index
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:100
* @route '/admin/businesses'
*/
const index8c8e212d400b1e5f7bb096b3a45096d9 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index8c8e212d400b1e5f7bb096b3a45096d9.url(options),
    method: 'get',
})

index8c8e212d400b1e5f7bb096b3a45096d9.definition = {
    methods: ["get","head"],
    url: '/admin/businesses',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::index
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:100
* @route '/admin/businesses'
*/
index8c8e212d400b1e5f7bb096b3a45096d9.url = (options?: RouteQueryOptions) => {
    return index8c8e212d400b1e5f7bb096b3a45096d9.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::index
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:100
* @route '/admin/businesses'
*/
index8c8e212d400b1e5f7bb096b3a45096d9.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index8c8e212d400b1e5f7bb096b3a45096d9.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::index
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:100
* @route '/admin/businesses'
*/
index8c8e212d400b1e5f7bb096b3a45096d9.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index8c8e212d400b1e5f7bb096b3a45096d9.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::index
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:100
* @route '/admin/businesses'
*/
const index8c8e212d400b1e5f7bb096b3a45096d9Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index8c8e212d400b1e5f7bb096b3a45096d9.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::index
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:100
* @route '/admin/businesses'
*/
index8c8e212d400b1e5f7bb096b3a45096d9Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index8c8e212d400b1e5f7bb096b3a45096d9.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::index
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:100
* @route '/admin/businesses'
*/
index8c8e212d400b1e5f7bb096b3a45096d9Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index8c8e212d400b1e5f7bb096b3a45096d9.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index8c8e212d400b1e5f7bb096b3a45096d9.form = index8c8e212d400b1e5f7bb096b3a45096d9Form

/**
* Multiple routes resolve to \App\Http\Controllers\StaffBusinessDirectoryController::index, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `index['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const index = {
    '/api/v1/staff/businesses': indexdb3a888129fba9a701bb6313c25269b6,
    '/admin/businesses': index8c8e212d400b1e5f7bb096b3a45096d9,
}

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::show
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:113
* @route '/admin/businesses/{business}'
*/
export const show = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/admin/businesses/{business}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::show
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:113
* @route '/admin/businesses/{business}'
*/
show.url = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { business: args }
    }

    if (Array.isArray(args)) {
        args = {
            business: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
    }

    return show.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::show
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:113
* @route '/admin/businesses/{business}'
*/
show.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::show
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:113
* @route '/admin/businesses/{business}'
*/
show.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::show
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:113
* @route '/admin/businesses/{business}'
*/
const showForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::show
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:113
* @route '/admin/businesses/{business}'
*/
showForm.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::show
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:113
* @route '/admin/businesses/{business}'
*/
showForm.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::flashAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:174
* @route '/admin/businesses/{business}/flash-audit'
*/
export const flashAudit = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: flashAudit.url(args, options),
    method: 'post',
})

flashAudit.definition = {
    methods: ["post"],
    url: '/admin/businesses/{business}/flash-audit',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::flashAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:174
* @route '/admin/businesses/{business}/flash-audit'
*/
flashAudit.url = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { business: args }
    }

    if (Array.isArray(args)) {
        args = {
            business: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
    }

    return flashAudit.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::flashAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:174
* @route '/admin/businesses/{business}/flash-audit'
*/
flashAudit.post = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: flashAudit.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::flashAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:174
* @route '/admin/businesses/{business}/flash-audit'
*/
const flashAuditForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: flashAudit.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::flashAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:174
* @route '/admin/businesses/{business}/flash-audit'
*/
flashAuditForm.post = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: flashAudit.url(args, options),
    method: 'post',
})

flashAudit.form = flashAuditForm

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::redispatchAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:187
* @route '/admin/businesses/{business}/audits/{assignment}/redispatch'
*/
export const redispatchAudit = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: redispatchAudit.url(args, options),
    method: 'post',
})

redispatchAudit.definition = {
    methods: ["post"],
    url: '/admin/businesses/{business}/audits/{assignment}/redispatch',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::redispatchAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:187
* @route '/admin/businesses/{business}/audits/{assignment}/redispatch'
*/
redispatchAudit.url = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            business: args[0],
            assignment: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
        assignment: args.assignment,
    }

    return redispatchAudit.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::redispatchAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:187
* @route '/admin/businesses/{business}/audits/{assignment}/redispatch'
*/
redispatchAudit.post = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: redispatchAudit.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::redispatchAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:187
* @route '/admin/businesses/{business}/audits/{assignment}/redispatch'
*/
const redispatchAuditForm = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: redispatchAudit.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::redispatchAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:187
* @route '/admin/businesses/{business}/audits/{assignment}/redispatch'
*/
redispatchAuditForm.post = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: redispatchAudit.url(args, options),
    method: 'post',
})

redispatchAudit.form = redispatchAuditForm

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::closeAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:196
* @route '/admin/businesses/{business}/audits/{assignment}/close'
*/
export const closeAudit = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: closeAudit.url(args, options),
    method: 'post',
})

closeAudit.definition = {
    methods: ["post"],
    url: '/admin/businesses/{business}/audits/{assignment}/close',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::closeAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:196
* @route '/admin/businesses/{business}/audits/{assignment}/close'
*/
closeAudit.url = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            business: args[0],
            assignment: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
        assignment: args.assignment,
    }

    return closeAudit.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::closeAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:196
* @route '/admin/businesses/{business}/audits/{assignment}/close'
*/
closeAudit.post = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: closeAudit.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::closeAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:196
* @route '/admin/businesses/{business}/audits/{assignment}/close'
*/
const closeAuditForm = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: closeAudit.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::closeAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:196
* @route '/admin/businesses/{business}/audits/{assignment}/close'
*/
closeAuditForm.post = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: closeAudit.url(args, options),
    method: 'post',
})

closeAudit.form = closeAuditForm

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::withdrawAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:206
* @route '/admin/businesses/{business}/audits/{assignment}/withdraw'
*/
export const withdrawAudit = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: withdrawAudit.url(args, options),
    method: 'post',
})

withdrawAudit.definition = {
    methods: ["post"],
    url: '/admin/businesses/{business}/audits/{assignment}/withdraw',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::withdrawAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:206
* @route '/admin/businesses/{business}/audits/{assignment}/withdraw'
*/
withdrawAudit.url = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            business: args[0],
            assignment: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
        assignment: args.assignment,
    }

    return withdrawAudit.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::withdrawAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:206
* @route '/admin/businesses/{business}/audits/{assignment}/withdraw'
*/
withdrawAudit.post = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: withdrawAudit.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::withdrawAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:206
* @route '/admin/businesses/{business}/audits/{assignment}/withdraw'
*/
const withdrawAuditForm = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: withdrawAudit.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::withdrawAudit
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:206
* @route '/admin/businesses/{business}/audits/{assignment}/withdraw'
*/
withdrawAuditForm.post = (args: { business: string | number, assignment: string | number } | [business: string | number, assignment: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: withdrawAudit.url(args, options),
    method: 'post',
})

withdrawAudit.form = withdrawAuditForm

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::statementReview
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:234
* @route '/admin/businesses/{business}/statement-review'
*/
export const statementReview = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: statementReview.url(args, options),
    method: 'post',
})

statementReview.definition = {
    methods: ["post"],
    url: '/admin/businesses/{business}/statement-review',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::statementReview
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:234
* @route '/admin/businesses/{business}/statement-review'
*/
statementReview.url = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { business: args }
    }

    if (Array.isArray(args)) {
        args = {
            business: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
    }

    return statementReview.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::statementReview
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:234
* @route '/admin/businesses/{business}/statement-review'
*/
statementReview.post = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: statementReview.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::statementReview
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:234
* @route '/admin/businesses/{business}/statement-review'
*/
const statementReviewForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: statementReview.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::statementReview
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:234
* @route '/admin/businesses/{business}/statement-review'
*/
statementReviewForm.post = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: statementReview.url(args, options),
    method: 'post',
})

statementReview.form = statementReviewForm

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::auditorIndependence
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:216
* @route '/admin/businesses/{business}/auditors/{party}/independence'
*/
export const auditorIndependence = (args: { business: string | number, party: string | number } | [business: string | number, party: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: auditorIndependence.url(args, options),
    method: 'post',
})

auditorIndependence.definition = {
    methods: ["post"],
    url: '/admin/businesses/{business}/auditors/{party}/independence',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::auditorIndependence
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:216
* @route '/admin/businesses/{business}/auditors/{party}/independence'
*/
auditorIndependence.url = (args: { business: string | number, party: string | number } | [business: string | number, party: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            business: args[0],
            party: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
        party: args.party,
    }

    return auditorIndependence.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace('{party}', parsedArgs.party.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::auditorIndependence
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:216
* @route '/admin/businesses/{business}/auditors/{party}/independence'
*/
auditorIndependence.post = (args: { business: string | number, party: string | number } | [business: string | number, party: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: auditorIndependence.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::auditorIndependence
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:216
* @route '/admin/businesses/{business}/auditors/{party}/independence'
*/
const auditorIndependenceForm = (args: { business: string | number, party: string | number } | [business: string | number, party: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: auditorIndependence.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::auditorIndependence
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:216
* @route '/admin/businesses/{business}/auditors/{party}/independence'
*/
auditorIndependenceForm.post = (args: { business: string | number, party: string | number } | [business: string | number, party: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: auditorIndependence.url(args, options),
    method: 'post',
})

auditorIndependence.form = auditorIndependenceForm

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::onboard
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:269
* @route '/admin/businesses/onboard'
*/
export const onboard = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: onboard.url(options),
    method: 'post',
})

onboard.definition = {
    methods: ["post"],
    url: '/admin/businesses/onboard',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::onboard
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:269
* @route '/admin/businesses/onboard'
*/
onboard.url = (options?: RouteQueryOptions) => {
    return onboard.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::onboard
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:269
* @route '/admin/businesses/onboard'
*/
onboard.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: onboard.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::onboard
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:269
* @route '/admin/businesses/onboard'
*/
const onboardForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: onboard.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBusinessDirectoryController::onboard
* @see app/Http/Controllers/StaffBusinessDirectoryController.php:269
* @route '/admin/businesses/onboard'
*/
onboardForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: onboard.url(options),
    method: 'post',
})

onboard.form = onboardForm

const StaffBusinessDirectoryController = { index, show, flashAudit, redispatchAudit, closeAudit, withdrawAudit, statementReview, auditorIndependence, onboard }

export default StaffBusinessDirectoryController