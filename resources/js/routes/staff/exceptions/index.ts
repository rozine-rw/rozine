import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import cartReleases from './cart-releases'
import screening from './screening'
/**
* @see \App\Http\Controllers\StaffExceptionsController::__invoke
* @see app/Http/Controllers/StaffExceptionsController.php:24
* @route '/admin/exceptions'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/exceptions',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffExceptionsController::__invoke
* @see app/Http/Controllers/StaffExceptionsController.php:24
* @route '/admin/exceptions'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffExceptionsController::__invoke
* @see app/Http/Controllers/StaffExceptionsController.php:24
* @route '/admin/exceptions'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffExceptionsController::__invoke
* @see app/Http/Controllers/StaffExceptionsController.php:24
* @route '/admin/exceptions'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffExceptionsController::__invoke
* @see app/Http/Controllers/StaffExceptionsController.php:24
* @route '/admin/exceptions'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffExceptionsController::__invoke
* @see app/Http/Controllers/StaffExceptionsController.php:24
* @route '/admin/exceptions'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffExceptionsController::__invoke
* @see app/Http/Controllers/StaffExceptionsController.php:24
* @route '/admin/exceptions'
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
* @see \App\Http\Controllers\StaffExceptionActionController::assign
* @see app/Http/Controllers/StaffExceptionActionController.php:29
* @route '/admin/exceptions/{kind}/{subject}/assign'
*/
export const assign = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: assign.url(args, options),
    method: 'post',
})

assign.definition = {
    methods: ["post"],
    url: '/admin/exceptions/{kind}/{subject}/assign',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffExceptionActionController::assign
* @see app/Http/Controllers/StaffExceptionActionController.php:29
* @route '/admin/exceptions/{kind}/{subject}/assign'
*/
assign.url = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            kind: args[0],
            subject: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        kind: args.kind,
        subject: args.subject,
    }

    return assign.definition.url
            .replace('{kind}', parsedArgs.kind.toString())
            .replace('{subject}', parsedArgs.subject.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffExceptionActionController::assign
* @see app/Http/Controllers/StaffExceptionActionController.php:29
* @route '/admin/exceptions/{kind}/{subject}/assign'
*/
assign.post = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: assign.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffExceptionActionController::assign
* @see app/Http/Controllers/StaffExceptionActionController.php:29
* @route '/admin/exceptions/{kind}/{subject}/assign'
*/
const assignForm = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: assign.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffExceptionActionController::assign
* @see app/Http/Controllers/StaffExceptionActionController.php:29
* @route '/admin/exceptions/{kind}/{subject}/assign'
*/
assignForm.post = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: assign.url(args, options),
    method: 'post',
})

assign.form = assignForm

/**
* @see \App\Http\Controllers\StaffExceptionActionController::escalate
* @see app/Http/Controllers/StaffExceptionActionController.php:34
* @route '/admin/exceptions/{kind}/{subject}/escalate'
*/
export const escalate = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: escalate.url(args, options),
    method: 'post',
})

escalate.definition = {
    methods: ["post"],
    url: '/admin/exceptions/{kind}/{subject}/escalate',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffExceptionActionController::escalate
* @see app/Http/Controllers/StaffExceptionActionController.php:34
* @route '/admin/exceptions/{kind}/{subject}/escalate'
*/
escalate.url = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            kind: args[0],
            subject: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        kind: args.kind,
        subject: args.subject,
    }

    return escalate.definition.url
            .replace('{kind}', parsedArgs.kind.toString())
            .replace('{subject}', parsedArgs.subject.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffExceptionActionController::escalate
* @see app/Http/Controllers/StaffExceptionActionController.php:34
* @route '/admin/exceptions/{kind}/{subject}/escalate'
*/
escalate.post = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: escalate.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffExceptionActionController::escalate
* @see app/Http/Controllers/StaffExceptionActionController.php:34
* @route '/admin/exceptions/{kind}/{subject}/escalate'
*/
const escalateForm = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: escalate.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffExceptionActionController::escalate
* @see app/Http/Controllers/StaffExceptionActionController.php:34
* @route '/admin/exceptions/{kind}/{subject}/escalate'
*/
escalateForm.post = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: escalate.url(args, options),
    method: 'post',
})

escalate.form = escalateForm

/**
* @see \App\Http\Controllers\StaffExceptionActionController::resolve
* @see app/Http/Controllers/StaffExceptionActionController.php:39
* @route '/admin/exceptions/{kind}/{subject}/resolve'
*/
export const resolve = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resolve.url(args, options),
    method: 'post',
})

resolve.definition = {
    methods: ["post"],
    url: '/admin/exceptions/{kind}/{subject}/resolve',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffExceptionActionController::resolve
* @see app/Http/Controllers/StaffExceptionActionController.php:39
* @route '/admin/exceptions/{kind}/{subject}/resolve'
*/
resolve.url = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            kind: args[0],
            subject: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        kind: args.kind,
        subject: args.subject,
    }

    return resolve.definition.url
            .replace('{kind}', parsedArgs.kind.toString())
            .replace('{subject}', parsedArgs.subject.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffExceptionActionController::resolve
* @see app/Http/Controllers/StaffExceptionActionController.php:39
* @route '/admin/exceptions/{kind}/{subject}/resolve'
*/
resolve.post = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resolve.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffExceptionActionController::resolve
* @see app/Http/Controllers/StaffExceptionActionController.php:39
* @route '/admin/exceptions/{kind}/{subject}/resolve'
*/
const resolveForm = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resolve.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffExceptionActionController::resolve
* @see app/Http/Controllers/StaffExceptionActionController.php:39
* @route '/admin/exceptions/{kind}/{subject}/resolve'
*/
resolveForm.post = (args: { kind: string | number, subject: string | number } | [kind: string | number, subject: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resolve.url(args, options),
    method: 'post',
})

resolve.form = resolveForm

const exceptions = {
    index: Object.assign(index, index),
    cartReleases: Object.assign(cartReleases, cartReleases),
    screening: Object.assign(screening, screening),
    assign: Object.assign(assign, assign),
    escalate: Object.assign(escalate, escalate),
    resolve: Object.assign(resolve, resolve),
}

export default exceptions